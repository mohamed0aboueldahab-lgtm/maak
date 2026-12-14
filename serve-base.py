import http.server
import os
import socketserver

ROOT = '/tmp/site_root'
os.makedirs(ROOT, exist_ok=True)
link = os.path.join(ROOT, 'maak')
if os.path.islink(link) or os.path.exists(link):
    os.remove(link)
os.symlink('/tmp/maak/dist', link)
os.chdir(ROOT)


class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.translate_path(self.path)
        if not os.path.exists(path):
            self.path = '/maak/index.html'
            path = self.translate_path(self.path)
        if os.path.isdir(path):
            index = os.path.join(path, 'index.html')
            if os.path.exists(index):
                self.path = self.path.rstrip('/') + '/index.html'
        return super().send_head()

    def log_message(self, *args):
        pass


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('127.0.0.1', 8096), SPAHandler) as httpd:
    httpd.serve_forever()
