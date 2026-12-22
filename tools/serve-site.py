"""Test only the static distribution. Serve it at the root and the Pages prefix."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial


class Site(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if path.startswith("/juego-gta/"):
            path = path[len("/juego-gta"):]
        return super().translate_path(path)


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent / "dist"
    if not (root / "sandbox.html").is_file():
        raise SystemExit("Run npm run build first")
    handler = partial(Site, directory=str(root))
    ThreadingHTTPServer(("127.0.0.1", 4173), handler).serve_forever()
