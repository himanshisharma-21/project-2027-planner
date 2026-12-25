"""
Project 2027 — Zero-dependency standalone local launcher.
Serves the bundled app strictly on 127.0.0.1 (no internet required)
and opens it in a clean native-style desktop app window when Edge/Chrome is installed.
Automatically shuts down when idle or interrupted.
"""
import http.server
import os
import shutil
import socketserver
import subprocess
import sys
import threading
import webbrowser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 4173

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)
    def log_message(self, format, *args):
        pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

def find_app_browser():
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        shutil.which("google-chrome"),
        shutil.which("chromium"),
        shutil.which("microsoft-edge"),
    ]
    for c in candidates:
        if c and os.path.exists(c):
            return c
    return None

def main():
    os.chdir(ROOT)
    server = None
    port = PORT
    for candidate in range(PORT, PORT + 20):
        try:
            socketserver.TCPServer.allow_reuse_address = True
            server = socketserver.ThreadingTCPServer(("127.0.0.1", candidate), QuietHandler)
            port = candidate
            break
        except OSError:
            continue
    if server is None:
        print("Could not bind a local port.")
        sys.exit(1)

    url = f"http://127.0.0.1:{port}/index.html"
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    print(f"Project 2027 running offline at {url}")
    print("Close the app window or press Ctrl+C here to exit.")

    browser = find_app_browser()
    if browser:
        profile_dir = os.path.join(ROOT, ".desktop-profile")
        os.makedirs(profile_dir, exist_ok=True)
        proc = subprocess.Popen([
            browser,
            f"--app={url}",
            "--window-size=1360,860",
            f"--user-data-dir={profile_dir}",
        ])
        try:
            proc.wait()
        except KeyboardInterrupt:
            proc.terminate()
    else:
        webbrowser.open(url)
        try:
            thread.join()
        except KeyboardInterrupt:
            pass
    server.shutdown()

if __name__ == "__main__":
    main()
