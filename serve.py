#!/usr/bin/env python3
"""
用 Python 标准库托管 Vite 构建产物（dist 目录）。

用法：
    python serve.py            # 默认 http://127.0.0.1:8000
    python serve.py 8080       # 指定端口
    python serve.py 8000 0.0.0.0  # 指定端口 + 允许局域网访问

只依赖标准库，不需要 pip install 任何东西。
"""

import os
import sys
import socket
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DIST_DIR = os.path.join(BASE_DIR, "dist")


class SpaHandler(SimpleHTTPRequestHandler):
    """静态文件服务器；找不到的路径统一回退到 index.html（SPA 兜底）。"""

    def do_GET(self):
        path = self.translate_path(self.path)
        if not os.path.exists(path) and "." not in os.path.basename(self.path):
            self.path = "/index.html"
        return super().do_GET()

    def end_headers(self):
        # 开发演示时避免浏览器死缓存旧的 JS/CSS
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stdout.write("  %s - %s\n" % (self.address_string(), fmt % args))


def pick_port(host, preferred):
    """端口被占用时自动往后找，最多试 20 个。"""
    for port in range(preferred, preferred + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                s.bind((host, port))
                return port
            except OSError:
                continue
    raise SystemExit("端口 %s 起连续 20 个都被占用，请换一个端口。" % preferred)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    host = sys.argv[2] if len(sys.argv) > 2 else "127.0.0.1"

    if not os.path.isdir(DIST_DIR):
        raise SystemExit(
            "找不到 dist 目录。请先在项目根目录执行：\n    npm install\n    npm run build"
        )
    if not os.path.isfile(os.path.join(DIST_DIR, "index.html")):
        raise SystemExit("dist 目录里没有 index.html，构建可能失败了，请检查 npm run build 的输出。")

    port = pick_port(host, port)
    handler = functools.partial(SpaHandler, directory=DIST_DIR)

    print("=" * 56)
    print("  健康指标实验室 · 静态托管（Python http.server）")
    print("   服务目录 : %s" % DIST_DIR)
    print("   访问地址 : http://%s:%d" % (host if host != "0.0.0.0" else "127.0.0.1", port))
    print("   停止服务 : Ctrl + C")
    print("=" * 56)

    with ThreadingHTTPServer((host, port), handler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n已停止。")


if __name__ == "__main__":
    main()
