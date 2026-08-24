#!/usr/bin/env python3
# Servidor de preview da versão final (out/).
# Redireciona /rota -> /rota/ (como o Next fazia) e serve o app estático.
import http.server
import os
import urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = urllib.parse.unquote(parsed.path)
        fs = os.path.join(ROOT, path.lstrip("/"))
        if os.path.isdir(fs) and not parsed.path.endswith("/"):
            qs = ("?" + parsed.query) if parsed.query else ""
            self.send_response(302)
            self.send_header("Location", path + "/" + qs)
            self.end_headers()
            return
        super().do_GET()


if __name__ == "__main__":
    http.server.ThreadingHTTPServer(("0.0.0.0", 3000), Handler).serve_forever()
