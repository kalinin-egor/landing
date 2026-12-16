#!/usr/bin/python3 -I
"""Forced SSH command for kalinin-deploy. Install outside the site as root."""
import fcntl
import gzip
import os
from pathlib import Path
import re
import shutil
import signal
import sys
import tarfile
import tempfile
import time
from xml.etree import ElementTree

ROOT = Path("/var/www/kalinin.ai")
RELEASES = ROOT / "releases"
EXTENSIONS = {
    ".html", ".css", ".js", ".svg", ".png", ".ico", ".webp", ".jpeg", ".jpg",
    ".avif", ".woff2", ".json", ".webmanifest", ".txt", ".xml",
}
MAX_UPLOAD = 16 * 1024 * 1024
MAX_UNPACKED = 32 * 1024 * 1024
MAX_MEMBERS = 512
BLOCK = tarfile.BLOCKSIZE


def abort_upload(signum, frame):
    raise TimeoutError("upload interrupted")


def copy_limited(source, target, limit):
    while chunk := source.read(65536):
        limit -= len(chunk)
        if limit < 0:
            raise ValueError("archive limit exceeded")
        target.write(chunk)
    target.seek(0)


def extract(stream, stage):
    # Read only plain ustar headers. Ignore ownership and permissions and
    # never let archive-provided metadata create links or special files.
    for _ in range(MAX_MEMBERS + 1):
        block = stream.read(BLOCK)
        if block == bytes(BLOCK):
            if stream.read(BLOCK) != bytes(BLOCK) or any(stream.read()):
                raise ValueError("invalid tar trailer")
            return
        entry = tarfile.TarInfo.frombuf(block, "utf-8", "strict")
        if entry.type not in (tarfile.REGTYPE, tarfile.AREGTYPE, tarfile.DIRTYPE):
            raise ValueError("only files and directories allowed")
        if entry.size < 0 or entry.size > MAX_UNPACKED or (entry.isdir() and entry.size):
            raise ValueError("invalid entry size")
        if entry.isdir() and entry.name == ".":
            continue
        parts = entry.name.removeprefix("./").split("/")
        if len(parts) > 10 or not all(re.fullmatch(r"[a-zA-Z0-9_-][a-zA-Z0-9._-]*", p) for p in parts):
            raise ValueError("invalid entry path")
        path = stage.joinpath(*parts)
        if entry.isdir():
            path.mkdir(parents=True, exist_ok=True)
            continue
        if path.suffix.lower() not in EXTENSIONS:
            raise ValueError("unsupported file type")
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as target:
            left = entry.size
            while left:
                chunk = stream.read(min(left, 65536))
                if not chunk:
                    raise ValueError("truncated file")
                target.write(chunk)
                left -= len(chunk)
        stream.seek(-entry.size % BLOCK, os.SEEK_CUR)
    raise ValueError("too many entries")


def validate(stage):
    for name in ("index.html", "ru/index.html", "robots.txt", "sitemap.xml"):
        path = stage / name
        if not path.is_file() or not 0 < path.stat().st_size <= 1024 * 1024:
            raise ValueError(f"missing or invalid {name}")
        content = path.read_text(encoding="utf-8").lower()
        if name.endswith(".html") and ("<html" not in content or "</html>" not in content):
            raise ValueError(f"invalid HTML in {name}")
        if name == "robots.txt" and "user-agent:" not in content:
            raise ValueError("missing user-agent in robots.txt")
    sitemap = ElementTree.parse(stage / "sitemap.xml")
    urls = {node.text for node in sitemap.findall("{*}url/{*}loc")}
    if not {"https://kalinin.ai/", "https://kalinin.ai/ru/"} <= urls:
        raise ValueError("missing homepage in sitemap")


def publish(source):
    RELEASES.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=ROOT, prefix=".stage-") as tmp:
        stage = Path(tmp) / "site"
        stage.mkdir()
        with tempfile.TemporaryFile(dir=tmp) as packed, tempfile.TemporaryFile(dir=tmp) as raw:
            copy_limited(source, packed, MAX_UPLOAD)
            with gzip.GzipFile(fileobj=packed, mode="rb") as decoded:
                copy_limited(decoded, raw, MAX_UNPACKED)
            extract(raw, stage)
        validate(stage)
        signal.alarm(0)
        release = RELEASES / str(time.time_ns())
        link = Path(tmp) / "current"
        link.symlink_to(release)
        stage.rename(release)
        try:
            link.replace(ROOT / "current")
        except OSError:
            shutil.rmtree(release)
            raise
    print(f"Published {release.name}")
    previous = sorted(
        p for p in RELEASES.iterdir()
        if p != release and re.fullmatch(r"[0-9]{19}", p.name)
        and not p.is_symlink() and p.is_dir()
    )
    for old in previous[:-4]:
        shutil.rmtree(old)


if __name__ == "__main__":
    if os.geteuid() == 0 or os.getenv("SSH_ORIGINAL_COMMAND") != "deploy":
        sys.exit("A restricted deploy session is required")
    os.umask(0o022)
    signal.signal(signal.SIGALRM, abort_upload)
    signal.signal(signal.SIGHUP, abort_upload)
    signal.alarm(120)
    with (ROOT / ".deploy.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        publish(sys.stdin.buffer)
