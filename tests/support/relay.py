# Minimal stand-in for ntfy.sh: POST /<topic> publishes, GET /<topic>/sse streams (same JSON shape as ntfy).
import json, time, threading, random, string
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
subs = {}; lock = threading.Lock()
def rid(): return ''.join(random.choice(string.ascii_letters) for _ in range(10))
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*'); self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); self.send_header('Access-Control-Allow-Headers', '*')
    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()
    def do_POST(self):
        t = self.path.strip('/'); n = int(self.headers.get('Content-Length', 0)); body = self.rfile.read(n).decode()
        msg = {'id': rid(), 'time': int(time.time()), 'event': 'message', 'topic': t, 'message': body}
        with lock: qs = list(subs.get(t, []))
        for q in qs: q.append(msg)
        self.send_response(200); self.cors(); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(json.dumps(msg).encode())
    def do_GET(self):
        if not self.path.endswith('/sse'): self.send_response(404); self.end_headers(); return
        t = self.path.strip('/')[:-4]; q = []
        with lock: subs.setdefault(t, []).append(q)
        self.send_response(200); self.cors(); self.send_header('Content-Type', 'text/event-stream'); self.send_header('Cache-Control', 'no-cache'); self.end_headers()
        try:
            self.wfile.write(('data: ' + json.dumps({'id': rid(), 'time': int(time.time()), 'event': 'open', 'topic': t}) + '\n\n').encode()); self.wfile.flush()
            k = 0
            while True:
                while q:
                    m = q.pop(0); self.wfile.write(('data: ' + json.dumps(m) + '\n\n').encode()); self.wfile.flush()
                time.sleep(.05); k += 1
                if k % 400 == 0: self.wfile.write(('data: ' + json.dumps({'event': 'keepalive', 'topic': t}) + '\n\n').encode()); self.wfile.flush()
        except Exception: pass
        finally:
            with lock: subs[t].remove(q)
import sys
ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8767), H).serve_forever()
