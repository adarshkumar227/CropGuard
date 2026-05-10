from __future__ import annotations

import logging
from pathlib import Path

from werkzeug.serving import make_server

from flask_api import app

ROOT_DIR = Path(__file__).resolve().parent.parent
LOG_FILE = ROOT_DIR / "logs" / "ml-service.log"


def configure_logging() -> None:
    LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
    logging.basicConfig(
        filename=LOG_FILE,
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
    )
    logging.getLogger("werkzeug").setLevel(logging.INFO)


def main() -> None:
    configure_logging()
    logging.info("Starting ML service on http://127.0.0.1:8000")
    print("")
    print("ML service is running.")
    print("ML Health: http://127.0.0.1:8000/health")
    print("")
    server = make_server("127.0.0.1", 8000, app, threaded=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
