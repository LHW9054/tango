"""単語帳 tango: 記録は同じフォルダの words.json だけに保存する（DB なし）。"""
import json, os, sys, threading, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get("TANGO_DATA", os.path.join(HERE, "words.json"))
PORT = int(os.environ.get("TANGO_PORT", "8177"))
URL = f"http://localhost:{PORT}/"
HOSTS = {f"localhost:{PORT}", f"127.0.0.1:{PORT}"}
FILES = {
    "/": ("index.html", "text/html"),
    "/style.css": ("style.css", "text/css"),
    "/app.js": ("app.js", "text/javascript"),
}
lock = threading.Lock()


def load():
    with open(DATA, encoding="utf-8") as f:
        return json.load(f)


def dump(d):
    # 1 単語 1 行にして、git の差分で追加した単語が分かるようにする
    rows = ",\n".join(json.dumps(w, ensure_ascii=False) for w in d["words"])
    log = json.dumps(d["log"], ensure_ascii=False)
    return f'{{\n"rev": {d["rev"]},\n"words": [\n{rows}\n],\n"log": {log}\n}}\n'


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, body, kind="application/json"):
        self.send_response(code)
        self.send_header("Content-Type", kind + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Tango", "file")
        self.end_headers()
        self.wfile.write(body)

    def allowed(self):
        origin = self.headers.get("Origin")
        return self.headers.get("Host") in HOSTS and (
            origin is None or origin.removeprefix("http://") in HOSTS)

    def do_GET(self):
        if not self.allowed():
            return self.reply(403, b"{}")
        if self.path in FILES:
            name, kind = FILES[self.path]
            with open(os.path.join(HERE, name), "rb") as f:
                return self.reply(200, f.read(), kind)
        if self.path == "/words.json":
            with lock:
                return self.reply(200, json.dumps(load(), ensure_ascii=False).encode())
        self.reply(404, b"{}")

    def do_POST(self):
        if not self.allowed() or self.path != "/words.json":
            return self.reply(403, b"{}")
        try:
            new = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            assert isinstance(new["words"], list) and isinstance(new["log"], dict)
            rev = int(new["rev"])
        except Exception:
            return self.reply(400, b"{}")
        with lock:
            # 別のタブが先に保存していたら上書きしない
            if load()["rev"] != rev:
                return self.reply(409, b"{}")
            new["rev"] = rev + 1
            tmp = DATA + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                f.write(dump(new))
            os.replace(tmp, DATA)
        self.reply(200, json.dumps({"rev": rev + 1}).encode())

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    show = "--no-open" not in sys.argv
    try:
        server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    except OSError:
        # すでに起動していれば画面だけ開く
        if show:
            webbrowser.open(URL)
        print("이미 켜져 있습니다 / 起動済み:", URL)
        sys.exit()
    print("단어장이 켜졌습니다 / 起動しました:", URL)
    print("다 쓰면 이 창을 닫으세요. 기록은 저장되어 있습니다.")
    if show:
        webbrowser.open(URL)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
