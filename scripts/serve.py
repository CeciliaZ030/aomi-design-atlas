#!/usr/bin/env python3
"""Serve the static dist/ folder with precompressed, cacheable responses.

Standard library only. Each file is compressed once per encoding and again only
when its mtime or size changes, so edits in dist/ are picked up without a
restart. Brotli is used when the `brotli` module or Node's zlib brotli is
available and the client accepts it; otherwise gzip level 9. Only GET and HEAD
are served, directory listings are never produced, and paths are confined to
dist/.
"""
import argparse
import gzip
import hashlib
import http.server
import mimetypes
import posixpath
import shutil
import socket
import subprocess
import sys
import threading
import urllib.parse
from pathlib import Path

ROOT = (Path(__file__).resolve().parent.parent / "dist").resolve()

NODE_BROTLI_SCRIPT = (
    "const z=require('zlib');let c=[];"
    "process.stdin.on('data',d=>c.push(d));"
    "process.stdin.on('end',()=>{process.stdout.write(z.brotliCompressSync("
    "Buffer.concat(c),{params:{[z.constants.BROTLI_PARAM_QUALITY]:11}}))});"
)

BROTLI = None  # callable(bytes) -> bytes, or None when no brotli backend exists
BROTLI_BACKEND = "none"

_cache = {}  # (path, encoding) -> Entry
_locks = {}
_locks_guard = threading.Lock()


class Entry:
    __slots__ = ("sig", "body", "etag")

    def __init__(self, sig, body, etag):
        self.sig = sig
        self.body = body
        self.etag = etag


def load_brotli():
    """Return (compress_fn, backend_name), or (None, 'none')."""
    try:
        import brotli  # type: ignore

        return (lambda data: brotli.compress(data, quality=11)), "python-brotli"
    except ImportError:
        pass
    node = shutil.which("node")
    if node:
        try:
            probe = subprocess.run(
                [node, "-e", NODE_BROTLI_SCRIPT],
                input=b"probe",
                capture_output=True,
                timeout=20,
                check=True,
            )
        except (OSError, subprocess.SubprocessError):
            probe = None
        if probe is not None and probe.stdout:

            def node_brotli(data):
                out = subprocess.run(
                    [node, "-e", NODE_BROTLI_SCRIPT],
                    input=data,
                    capture_output=True,
                    check=True,
                )
                return out.stdout

            return node_brotli, "node-zlib"
    return None, "none"


def accepts(accept_header, coding):
    """True when Accept-Encoding lists `coding` with a non-zero q value."""
    for part in accept_header.split(","):
        fields = [f.strip() for f in part.split(";")]
        if fields[0].lower() != coding:
            continue
        q = 1.0
        for param in fields[1:]:
            if param.lower().startswith("q="):
                try:
                    q = float(param[2:])
                except ValueError:
                    q = 0.0
        if q > 0:
            return True
    return False


def choose_encoding(accept_header):
    if BROTLI is not None and accepts(accept_header, "br"):
        return "br"
    if accepts(accept_header, "gzip"):
        return "gzip"
    return "identity"


def lock_for(key):
    with _locks_guard:
        return _locks.setdefault(key, threading.Lock())


def get_entry(path, encoding):
    """Return the cached compressed body for `path`, rebuilding it if the file changed."""
    st = path.stat()
    sig = (st.st_mtime_ns, st.st_size)
    key = (str(path), encoding)
    entry = _cache.get(key)
    if entry is not None and entry.sig == sig:
        return entry
    with lock_for(key):
        entry = _cache.get(key)
        if entry is not None and entry.sig == sig:
            return entry
        raw = path.read_bytes()
        if encoding == "br":
            body = BROTLI(raw)
        elif encoding == "gzip":
            body = gzip.compress(raw, compresslevel=9, mtime=0)
        else:
            body = raw
        digest = hashlib.sha256(raw).hexdigest()[:32]
        entry = Entry(sig, body, f'"{digest}-{encoding}"')
        _cache[key] = entry
        return entry


def resolve(request_target):
    """Map a request target to a file inside ROOT, or None when it must be refused."""
    path = urllib.parse.unquote(urllib.parse.urlsplit(request_target).path)
    if "\x00" in path or "\\" in path:
        return None
    if path in ("", "/"):
        path = "/index.html"
    rel = posixpath.normpath(path.lstrip("/"))
    if rel in (".", "") or rel == ".." or rel.startswith("../") or rel.startswith("/"):
        return None
    target = (ROOT / rel).resolve()
    if not target.is_relative_to(ROOT) or not target.is_file():
        return None
    return target


def content_type(path):
    if path.suffix.lower() in (".html", ".htm"):
        return "text/html; charset=utf-8"
    guessed, _ = mimetypes.guess_type(path.name)
    return guessed or "application/octet-stream"


def etag_matches(if_none_match, etag):
    if not if_none_match:
        return False
    if if_none_match.strip() == "*":
        return True
    for candidate in if_none_match.split(","):
        candidate = candidate.strip()
        if candidate.startswith("W/"):
            candidate = candidate[2:]
        if candidate == etag:
            return True
    return False


class Handler(http.server.BaseHTTPRequestHandler):
    server_version = "atlas-serve/1.0"
    protocol_version = "HTTP/1.1"

    def setup(self):
        super().setup()
        try:
            self.connection.setsockopt(socket.IPPROTO_TCP, socket.TCP_CONGESTION, b"bbr")
        except (OSError, AttributeError):
            pass

    def do_GET(self):
        self._serve(head=False)

    def do_HEAD(self):
        self._serve(head=True)

    def _serve(self, head):
        target = resolve(self.path)
        if target is None:
            return self.send_error(http.HTTPStatus.NOT_FOUND)
        encoding = choose_encoding(self.headers.get("Accept-Encoding", ""))
        try:
            entry = get_entry(target, encoding)
        except OSError:
            return self.send_error(http.HTTPStatus.NOT_FOUND)

        if etag_matches(self.headers.get("If-None-Match"), entry.etag):
            self.send_response(http.HTTPStatus.NOT_MODIFIED)
            self.send_header("ETag", entry.etag)
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Vary", "Accept-Encoding")
            self.end_headers()
            return

        self.send_response(http.HTTPStatus.OK)
        self.send_header("Content-Type", content_type(target))
        if encoding != "identity":
            self.send_header("Content-Encoding", encoding)
        self.send_header("Content-Length", str(len(entry.body)))
        self.send_header("Vary", "Accept-Encoding")
        self.send_header("ETag", entry.etag)
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if not head:
            try:
                self.wfile.write(entry.body)
            except (BrokenPipeError, ConnectionResetError):
                pass

    def log_message(self, fmt, *args):
        sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))


def main():
    global BROTLI, BROTLI_BACKEND
    parser = argparse.ArgumentParser(description="Serve dist/ privately with compression.")
    parser.add_argument("--bind", default="127.0.0.1", help="address to bind (default 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8787, help="port to bind (default 8787)")
    args = parser.parse_args()

    BROTLI, BROTLI_BACKEND = load_brotli()
    print(f"serving {ROOT} on {args.bind}:{args.port} (brotli backend: {BROTLI_BACKEND})", flush=True)

    server = http.server.ThreadingHTTPServer((args.bind, args.port), Handler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
