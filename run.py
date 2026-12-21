import os
from flask import send_from_directory, jsonify, request
from backend import create_app

app = create_app()
FRONTEND = os.path.join(os.path.dirname(__file__), "frontend")

@app.route("/")
def index():
    return send_from_directory(FRONTEND, "index.html")

@app.route("/<path:path>")
def static_files(path):
    full = os.path.join(FRONTEND, path)
    if os.path.isfile(full):
        return send_from_directory(FRONTEND, path)
    return jsonify({"error": "not found"}), 404

@app.after_request
def smart_cache(r):
    # API и главная страница всегда свежие, а JS/CSS кэшируются браузером на 1 час
    if request.path.startswith("/api/") or request.path == "/" or request.path.endswith(".html"):
        r.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    elif request.path.endswith((".js", ".css", ".png", ".jpg", ".svg", ".woff2")):
        r.headers["Cache-Control"] = "public, no-cache, must-revalidate"
    return r

if __name__ == "__main__":
    app.run(debug=False, host="127.0.0.1", port=5000, threaded=True)
