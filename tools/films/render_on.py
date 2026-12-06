"""Render a film's frames on whichever machine is free: the laptop first (faster GPU), this PC otherwise.

  python tools/films/render_on.py films/<slug> [--laptop-workers 12] [--pc-workers 6] [--only pc|laptop]

- One render per machine at a time: a mkdir lock per machine in .previews-work/locks/ (stale after 3 h or when the
  owning process is gone). The call waits until a machine is free, so any number of film jobs can call it.
- Laptop (host in .previews-work/laptop.txt, user@host): film web/ + film.json are copied over, frames are rendered
  there by parallel render.mjs workers (--gpu), tarred, copied back and checked. If the laptop is unreachable or fails,
  the film falls back to this PC (tools/films/render_par.sh) without anyone having to step in.
- Ends with render/master.mp4 assembled here (render.mjs --resume with every frame present) and the frame count checked.
Films must keep every asset inside their web/ folder (it is all that is copied to the laptop)."""
import os, shutil, subprocess, sys, tarfile, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LOCKS = ROOT / ".previews-work" / "locks"
REMOTE_REPO = "stylist-repo/Stylist"      # under the laptop user's home
STALE_S = 3 * 3600
GITBASH = os.environ.get("GITBASH", "C:/Program Files/Git/bin/bash.exe" if os.name == "nt" else "bash")   # not the WSL bash.exe on PATH


def sh(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def host() -> str:
    p = ROOT / ".previews-work" / "laptop.txt"
    return p.read_text().strip() if p.exists() else ""


def laptop_up(h: str) -> bool:
    if not h or (ROOT / ".previews-work" / "laptop.off").exists(): return False   # owner switched the laptop off for us
    try: return sh(["ssh", "-o", "ConnectTimeout=6", "-o", "BatchMode=yes", h, "echo ok"], timeout=20).stdout.strip() == "ok"
    except subprocess.TimeoutExpired: return False


def take(name: str) -> bool:
    d = LOCKS / name; LOCKS.mkdir(parents=True, exist_ok=True)
    try:
        d.mkdir(); (d / "owner").write_text(f"{os.getpid()} {time.time():.0f}"); return True
    except FileExistsError:
        try:
            pid, t = (d / "owner").read_text().split()
            alive = sh(["tasklist", "/FI", f"PID eq {pid}"]).stdout.find(pid) >= 0 if os.name == "nt" else Path(f"/proc/{pid}").exists()
            if not alive or time.time() - float(t) > STALE_S: shutil.rmtree(d, ignore_errors=True); return take(name)
        except (OSError, ValueError): pass
        return False


def free(name: str): shutil.rmtree(LOCKS / name, ignore_errors=True)


def count(film: Path) -> int:
    out = sh(["node", str(ROOT / "tools/films/render.mjs"), str(film), str(film / "render"), "--count"], cwd=ROOT).stdout
    return int(out.split("frames")[-1].split()[0])


def frames_ok(film: Path, n: int) -> bool:
    fr = film / "render" / "frames"
    return fr.exists() and len(list(fr.glob("*.jpg"))) >= n


def on_laptop(film: Path, n: int, workers: int, h: str) -> bool:
    slug, rf = film.name, f"{REMOTE_REPO}/films/{film.name}"
    tar = ROOT / ".previews-work" / f"{slug}.up.tar"
    with tarfile.open(tar, "w") as t:          # web/ + film.json (+ script/timings the engine may read)
        for p in ["web", "film.json", "script.json", "tts/timings.json", "tts/words.json"]:
            if (film / p).exists(): t.add(film / p, arcname=p)
    ps = f"""$ErrorActionPreference='Stop'; Set-Location $HOME\\{REMOTE_REPO.replace('/', chr(92))}
New-Item -ItemType Directory -Force films\\{slug} | Out-Null
Remove-Item -Recurse -Force films\\{slug}\\web, films\\{slug}\\render -ErrorAction SilentlyContinue
tar -xf $HOME\\{slug}.up.tar -C films\\{slug}
$n={n}; $W={workers}; $step=[math]::Ceiling($n/$W)
$ps = 0..($W-1) | % {{ $a=$_*$step; $b=[math]::Min($a+$step-1,$n-1); if ($a -le $b) {{ Start-Process node -ArgumentList "tools/films/render.mjs films/{slug} films/{slug}/render --frames $a-$b --resume --gpu" -NoNewWindow -PassThru -RedirectStandardOutput "films\\{slug}\\w$_.log" -RedirectStandardError "films\\{slug}\\e$_.log" }} }}
$ps | Wait-Process
Start-Process node -ArgumentList "tools/films/render.mjs films/{slug} films/{slug}/render --frames 0-$($n-1) --resume --gpu" -NoNewWindow -Wait -RedirectStandardOutput "films\\{slug}\\wf.log" -RedirectStandardError "films\\{slug}\\ef.log"
$c=(Get-ChildItem films\\{slug}\\render\\frames -Filter *.jpg).Count; if ($c -lt $n) {{ throw "only $c of $n frames" }}
tar -cf $HOME\\{slug}.frames.tar -C films\\{slug}\\render frames
"""
    psf = ROOT / ".previews-work" / f"{slug}.render.ps1"; psf.write_text(ps, encoding="utf-8")
    try:
        for f in (tar, psf):
            r = sh(["scp", "-q", "-o", "BatchMode=yes", str(f), f"{h}:{f.name}"], timeout=900)
            if r.returncode: raise RuntimeError(f"scp up: {r.stderr[-300:]}")
        r = sh(["ssh", "-o", "BatchMode=yes", h, f"powershell -NoProfile -ExecutionPolicy Bypass -File {psf.name}"], timeout=4 * 3600)
        if r.returncode: raise RuntimeError(f"remote render: {(r.stdout + r.stderr)[-600:]}")
        back = ROOT / ".previews-work" / f"{slug}.frames.tar"
        r = sh(["scp", "-q", "-o", "BatchMode=yes", f"{h}:{slug}.frames.tar", str(back)], timeout=1800)
        if r.returncode: raise RuntimeError(f"scp back: {r.stderr[-300:]}")
        shutil.rmtree(film / "render" / "frames", ignore_errors=True); (film / "render").mkdir(exist_ok=True)
        with tarfile.open(back) as t: t.extractall(film / "render", filter="data")
        back.unlink(missing_ok=True); tar.unlink(missing_ok=True)
        sh(["ssh", "-o", "BatchMode=yes", h, f"del {slug}.frames.tar {slug}.up.tar {psf.name}"], timeout=60)
        return frames_ok(film, n)
    except (RuntimeError, subprocess.TimeoutExpired, OSError, tarfile.TarError) as e:
        print(f"laptop failed for {slug}: {e}", flush=True); return False


def on_pc(film: Path, workers: int) -> bool:
    shutil.rmtree(film / "render" / "frames", ignore_errors=True)
    r = subprocess.run([GITBASH, (ROOT / "tools/films/render_par.sh").as_posix(), film.as_posix(), (film / "render").as_posix(), str(workers), "--gpu"], cwd=ROOT)
    return r.returncode == 0


def main(a):
    film = Path(a[0]).resolve()
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    lw, pw, only = int(opt("--laptop-workers", 12)), int(opt("--pc-workers", 4)), opt("--only", "")
    n, h, t0 = count(film), host(), time.time()
    print(f"{film.name}: {n} frames", flush=True)
    while True:
        if only != "pc" and laptop_up(h) and take("laptop"):
            try: ok = on_laptop(film, n, lw, h)
            finally: free("laptop")
            if ok: where = "laptop"; break
            if only == "laptop": raise SystemExit(f"{film.name}: laptop render failed and --only laptop forbids the PC")
            only = "pc"                              # laptop broke: this film goes to the PC
        # this PC renders only when the laptop is gone (or --only pc / STYLIST_PC_RENDER=1): its renders made the owner's PC unusable
        pc_ok = only == "pc" or os.environ.get("STYLIST_PC_RENDER") == "1" or not laptop_up(h)
        if only != "laptop" and pc_ok and take("pc"):
            try: ok = on_pc(film, pw)
            finally: free("pc")
            if ok and frames_ok(film, n): where = "pc"; break
            raise SystemExit(f"{film.name}: render failed on the PC too")
        time.sleep(15)
    r = sh(["node", str(ROOT / "tools/films/render.mjs"), str(film), str(film / "render"), "--resume"], cwd=ROOT)
    if r.returncode or not (film / "render" / "master.mp4").exists(): raise SystemExit(f"assemble failed: {r.stderr[-400:]}")
    print(f"{film.name}: rendered on {where} in {time.time() - t0:.0f} s; master.mp4 ok", flush=True)
    log = ROOT / ".previews-work" / "render_log.tsv"
    with log.open("a", encoding="utf-8") as f: f.write(f"{film.name}\t{where}\t{n}\t{time.time() - t0:.0f}\n")


if __name__ == "__main__":
    main(sys.argv[1:])
