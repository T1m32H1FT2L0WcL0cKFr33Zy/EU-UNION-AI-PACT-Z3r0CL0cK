"""Minimal development server for the Premium Glob concept.

Serves the `deploy/` directory over HTTP. Usage:

    python server.py
    python server.py --port 8080 --host 0.0.0.0

Then open http://localhost:8000/premium_glob.html in a browser.
"""

from __future__ import annotations

import argparse
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class _CORSRequestHandler(SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()


def main() -> None:
    parser = argparse.ArgumentParser(description="Serve the Premium Glob HTML concept.")
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8000, help="Bind port (default: 8000)")
    args = parser.parse_args()

    deploy_dir = os.path.join(os.path.dirname(__file__), "deploy")
    os.chdir(deploy_dir)

    server = ThreadingHTTPServer((args.host, args.port), _CORSRequestHandler)
    print(f"Serving Premium Glob at http://{args.host}:{args.port}/premium_glob.html")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")


if __name__ == "__main__":
    main()
