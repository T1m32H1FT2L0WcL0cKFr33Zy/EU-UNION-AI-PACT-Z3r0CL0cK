# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Static deploy server for Finance Systems Compliance consolidated project."""

from __future__ import annotations

import argparse
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class _RouterHandler(SimpleHTTPRequestHandler):
    """Serve deploy_complete/ with route aliases for concept pages."""

    ROUTES = {
        "/": "index.html",
        "/dashboard": "eu_dashboard.html",
        "/datapipe": "datapipe.html",
        "/premium": "premium_glob.html",
        "/financeconcept": "index.html",
        "/zeptar": "zeptar.html",
        "/matis": "ma_tis_zeptar.html",
        "/sibling-repos": "sibling_repos.html",
        "/analytics": "analytics.html",
    }

    def translate_path(self, path: str) -> str:
        root = os.path.dirname(__file__)
        deploy_dir = os.path.join(root, "deploy_complete")
        if path in self.ROUTES:
            return os.path.join(deploy_dir, self.ROUTES[path])
        return super().translate_path(path)

    def end_headers(self) -> None:
        cors_origin = os.environ.get("FINANCE_CORS_ORIGIN", "http://127.0.0.1:8081")
        self.send_header("Access-Control-Allow-Origin", cors_origin)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Serve the consolidated Finance Systems Compliance site."
    )
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8081, help="Bind port (default: 8081)")
    args = parser.parse_args()
    os.chdir(os.path.join(os.path.dirname(__file__), "deploy_complete"))
    server = ThreadingHTTPServer((args.host, args.port), _RouterHandler)
    print(f"Serving consolidated site at http://{args.host}:{args.port}")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")


if __name__ == "__main__":
    main()
