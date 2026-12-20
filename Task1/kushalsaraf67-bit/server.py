import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlparse
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent
OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5"


def load_env():
    env_path = ROOT / ".env"
    if not env_path.exists():
        return

    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        name, value = line.split("=", 1)
        os.environ.setdefault(name.strip(), value.strip())


load_env()
API_KEY = os.environ.get("OPENWEATHER_API_KEY")


class WeatherHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed_url = urlparse(self.path)

        if parsed_url.path not in ("/api/weather", "/api/forecast"):
            super().do_GET()
            return

        if not API_KEY:
            self.send_json(500, {"message": "OPENWEATHER_API_KEY is missing"})
            return

        query = parse_qs(parsed_url.query)
        location = query.get("q", [""])[0].strip()
        units = query.get("units", ["metric"])[0]

        if not location:
            self.send_json(400, {"message": "City name is required"})
            return

        endpoint = "weather" if parsed_url.path == "/api/weather" else "forecast"
        params = urlencode({"appid": API_KEY, "q": location, "units": units})
        request = Request(
            f"{OPENWEATHER_BASE_URL}/{endpoint}?{params}",
            headers={"User-Agent": "Weather-App/1.0"},
        )

        try:
            with urlopen(request, timeout=10) as response:
                payload = json.loads(response.read().decode("utf-8"))
                self.send_json(response.status, payload)
        except Exception as error:
            status = getattr(error, "code", 502)
            message = getattr(error, "reason", str(error))
            self.send_json(status, {"message": str(message)})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 4173), WeatherHandler)
    print("Weather app running at http://127.0.0.1:4173")
    server.serve_forever()
