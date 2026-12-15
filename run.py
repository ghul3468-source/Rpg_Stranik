import os
from flask import send_from_directory, jsonify, request
from backend import create_app

app = create_app()
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0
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
def no_cache(r):
    r.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, max-age=0'
    return r



if __name__ == "__main__":
    app.run(debug=False, host="0.0.0.0", port=5000)
