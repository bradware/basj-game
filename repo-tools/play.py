#!/usr/bin/env python3
"""Plays the game on this computer. Open the address it prints, press Ctrl+C to stop.

usage: python3 repo-tools/play.py
"""
import functools
import http.server
import os

GAME = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'game')


class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2'}

    def log_request(self, *_):
        """only problems are printed, not every file"""


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=GAME))
print(f'Play it at http://localhost:{server.server_port}/   (Ctrl+C stops it)', flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
