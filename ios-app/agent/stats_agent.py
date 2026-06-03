#!/usr/bin/env python3
"""
ServerBox Stats Agent
Exposes system metrics over HTTP for the ServerBox iOS app.

Install:  pip3 install psutil
Run:      python3 stats_agent.py
Secure:   python3 stats_agent.py --api-key mysecret
"""

import argparse
import json
import os
import platform
import time
from http.server import BaseHTTPRequestHandler, HTTPServer

try:
    import psutil
except ImportError:
    raise SystemExit("psutil not found — run: pip3 install psutil")

API_KEY: str | None = None


def get_stats() -> dict:
    freq = psutil.cpu_freq()
    mem = psutil.virtual_memory()
    net = psutil.net_io_counters()

    disks = []
    for part in psutil.disk_partitions(all=False):
        skip_types = {"tmpfs", "devtmpfs", "squashfs", "overlay", "proc", "sysfs"}
        if part.fstype in skip_types or "loop" in part.device:
            continue
        try:
            u = psutil.disk_usage(part.mountpoint)
            disks.append({
                "mountpoint": part.mountpoint,
                "fstype": part.fstype,
                "total": u.total,
                "used": u.used,
                "free": u.free,
                "percent": u.percent,
            })
        except (PermissionError, OSError):
            continue

    return {
        "cpu": {
            "percent": psutil.cpu_percent(interval=0.3),
            "count": psutil.cpu_count(logical=True),
            "freq_mhz": freq.current if freq else None,
            "model": platform.processor() or None,
        },
        "memory": {
            "total": mem.total,
            "used": mem.used,
            "available": mem.available,
            "percent": mem.percent,
        },
        "disks": disks,
        "network": {
            "bytes_sent": net.bytes_sent,
            "bytes_recv": net.bytes_recv,
            "packets_sent": net.packets_sent,
            "packets_recv": net.packets_recv,
        },
        "uptime": time.time() - psutil.boot_time(),
        "hostname": platform.node(),
        "os": f"{platform.system()} {platform.release()}",
        "kernel": platform.version(),
        "load_avg": list(os.getloadavg()),
        "timestamp": time.time(),
    }


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        if self.path != "/api/stats":
            self.send_error(404)
            return

        if API_KEY and self.headers.get("X-API-Key", "") != API_KEY:
            self.send_error(401, "Unauthorized")
            return

        try:
            body = json.dumps(get_stats()).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)
        except Exception as e:
            self.send_error(500, str(e))


def main():
    global API_KEY
    parser = argparse.ArgumentParser(description="ServerBox Stats Agent")
    parser.add_argument("--port", type=int, default=9090)
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--api-key", default=os.environ.get("SERVERBOX_API_KEY", ""))
    args = parser.parse_args()

    API_KEY = args.api_key or None
    print(f"ServerBox agent listening on {args.host}:{args.port}")
    if API_KEY:
        print("API key auth enabled")
    else:
        print("WARNING: No API key set — consider --api-key for production use")

    HTTPServer((args.host, args.port), Handler).serve_forever()


if __name__ == "__main__":
    main()
