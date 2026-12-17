"""
Flask REST API for TextGuard - Plagiarism Similarity Scanner.

Exposed as a single Vercel Python Serverless Function at `/api/index.py`,
and also runnable directly for local development (`python3 api/index.py`).
"""

from flask import Flask, jsonify, request

try:
    from ._core.similarity import analyze_documents
except ImportError:
    from _core.similarity import analyze_documents

app = Flask(__name__)

MAX_DOCUMENT_LENGTH = 200_000


@app.after_request
def add_cors_headers(response):
    """Allow local React frontend requests during development."""
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


@app.route("/api/health", methods=["GET"])
def health_check():
    """Verify that the Flask backend is running."""
    return jsonify(
        {
            "status": "ok",
            "service": "TextGuard - Plagiarism Similarity Scanner",
            "algorithms": [
                "Suffix Array (Prefix Doubling)",
                "Kasai LCP Algorithm",
                "Cross-Document Generalized Suffix Array",
            ],
        }
    )


@app.route("/api/analyze", methods=["POST", "OPTIONS"])
def analyze():
    """Compare two documents using Suffix Array and Kasai LCP algorithms."""
    if request.method == "OPTIONS":
        return ("", 204)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return (
            jsonify(
                {
                    "error": "Invalid JSON request body. Expected a JSON object with 'doc1' and 'doc2'."
                }
            ),
            400,
        )

    doc1 = payload.get("doc1")
    doc2 = payload.get("doc2")
    doc1_name = payload.get("doc1_name", "Document 1")
    doc2_name = payload.get("doc2_name", "Document 2")
    min_match_length = payload.get("min_match_length", 4)

    if not isinstance(doc1, str) or not isinstance(doc2, str):
        return (
            jsonify({"error": "Both 'doc1' and 'doc2' must be text strings."}),
            400,
        )

    if not doc1.strip() or not doc2.strip():
        return (
            jsonify(
                {
                    "error": "Both documents must contain non-empty text before analysis."
                }
            ),
            400,
        )

    if len(doc1) > MAX_DOCUMENT_LENGTH or len(doc2) > MAX_DOCUMENT_LENGTH:
        return (
            jsonify(
                {
                    "error": f"Each document must be at most {MAX_DOCUMENT_LENGTH} characters."
                }
            ),
            400,
        )

    if not isinstance(min_match_length, int) or isinstance(min_match_length, bool) or not (1 <= min_match_length <= 100):
        return (
            jsonify(
                {"error": "'min_match_length' must be an integer between 1 and 100."}
            ),
            400,
        )

    safe_name1 = str(doc1_name).strip() or "Document 1"
    safe_name2 = str(doc2_name).strip() or "Document 2"

    try:
        result = analyze_documents(
            doc1=doc1,
            doc2=doc2,
            doc1_name=safe_name1,
            doc2_name=safe_name2,
            min_match_length=min_match_length,
        )
        return jsonify(result), 200
    except Exception as exc:
        return jsonify({"error": f"Analysis failed: {str(exc)}"}), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, debug=True)
