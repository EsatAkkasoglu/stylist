"""Run one heavy film job (render, mux, gate) at a time on this PC, so parallel film work never stacks renders.

  python tools/films/heavy.py <command ...>      e.g. python tools/films/heavy.py node tools/films/render.mjs films/x films/x/render --gpu

Waits for .previews-work/locks/heavy.lock (a directory, created atomically), runs the command at low priority with
ENCODE_THREADS=2, then releases the lock. A lock older than 30 minutes is treated as stale and taken over.
"""
import os, subprocess, sys, time
from pathlib import Path

LOCK = Path(__file__).resolve().parents[2] / ".previews-work" / "locks" / "heavy.lock"
LOCK.parent.mkdir(parents=True, exist_ok=True)
while True:
    try:
        LOCK.mkdir(); break
    except FileExistsError:
        if time.time() - LOCK.stat().st_mtime > 1800: LOCK.rmdir(); continue
        time.sleep(3)
try:
    env = dict(os.environ, ENCODE_THREADS="2")
    p = subprocess.Popen(sys.argv[1:], env=env, creationflags=getattr(subprocess, "BELOW_NORMAL_PRIORITY_CLASS", 0))
    sys.exit(p.wait())
finally:
    LOCK.rmdir()
