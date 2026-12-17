"""
Vercel Serverless Function entrypoint for the TextGuard Flask API.

Adds the backend directory to sys.path and exposes the Flask `app` instance
so `/api/health` and `/api/analyze` run seamlessly on Vercel.
"""

import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import app  # noqa: E402, F401
