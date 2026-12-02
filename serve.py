#!/usr/bin/env python3
"""
Static preview server for the Eid Al Etihad 2026 site.

Sends `Cache-Control: no-store` so the browser always fetches the current
HTML/CSS/JS (python -m http.server does not, which leads to stale stylesheets).

Usage:  python3 serve.py [port]      (default 4173)
"""
import functools
import http.server
import mimetypes
import os
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
ROOT = os.path.dirname(os.path.abspath(__file__))

mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/svg+xml", ".svg")


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()

    def log_message(self, fmt, *args):  # quieter logs
        sys.stderr.write("%s %s\n" % (self.command, self.path))


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    handler = functools.partial(Handler, directory=ROOT)
    with socketserver.ThreadingTCPServer(("0.0.0.0", PORT), handler) as httpd:
        print(f"Serving {ROOT} at http://0.0.0.0:{PORT}", flush=True)
        httpd.serve_forever()
