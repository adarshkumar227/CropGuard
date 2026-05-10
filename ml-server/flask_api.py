from __future__ import annotations

from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image, UnidentifiedImageError

from hybrid_model import get_model_metadata, predict_image

app = Flask(__name__)
CORS(app)


@app.get("/health")
def health_check():
    return jsonify({"status": "healthy", "service": "ml-api"})


@app.get("/model-info")
def model_info():
    return jsonify(get_model_metadata())


@app.post("/predict")
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image provided."}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "No image selected."}), 400

    try:
        image = Image.open(file.stream)
        result = predict_image(image)
        return jsonify(result)
    except UnidentifiedImageError:
        return jsonify({"error": "Uploaded file is not a valid image."}), 400
    except Exception as exc:  # pragma: no cover
        return jsonify({"error": f"Prediction failed: {exc}"}), 500


@app.errorhandler(404)
def not_found(_error):
    return jsonify({"error": "Endpoint not found"}), 404


@app.errorhandler(500)
def internal_error(_error):
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    print("Starting Flask ML API on http://127.0.0.1:8000")
    app.run(host="127.0.0.1", port=8000, debug=False)
