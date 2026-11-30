
import io
import os
import numpy as np

from PIL import Image, ImageOps
from flask import Flask, request, jsonify, render_template
from tensorflow.keras.models import load_model


# -------------------------------
# Flask setup
# -------------------------------

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(
    __name__,
    static_folder="statics",
    static_url_path="/static"
)

app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024


# -------------------------------
# Confidence threshold
# -------------------------------

# Predictions below 70% will be rejected.
# Confidence is calculated internally only.
CONFIDENCE_THRESHOLD = 0.70


# -------------------------------
# Model paths
# -------------------------------

MNIST_MODEL_PATH = os.path.join(
    BASE_DIR, "models", "fashion_mnist_cnn.keras"
)

REAL_MODEL_PATH = os.path.join(
    BASE_DIR, "models", "real_world_fashion_cnn.keras"
)


# -------------------------------
# Load both models
# -------------------------------

print("Loading Fashion-MNIST model...")

mnist_model = load_model(
    MNIST_MODEL_PATH,
    compile=False
)

print("Loading Real-World model...")

real_model = load_model(
    REAL_MODEL_PATH,
    compile=False
)

print("Both models loaded successfully!")
print("MNIST:", mnist_model.input_shape)
print("Real World:", real_model.input_shape)


# -------------------------------
# Class names
# -------------------------------

MNIST_CLASSES = [
    "T-shirt/top",
    "Trouser",
    "Pullover",
    "Dress",
    "Coat",
    "Sandal",
    "Shirt",
    "Sneaker",
    "Bag",
    "Ankle boot"
]

REAL_CLASSES = [
    "T-shirt / Top",
    "Trouser",
    "Pullover",
    "Dress",
    "Coat",
    "Sandal",
    "Shirt",
    "Sneaker",
    "Bag",
    "Heels"
]


# -------------------------------
# Image type detection
# -------------------------------

def detect_image_type(img):

    width, height = img.size

    # Detect grayscale images
    if img.mode in ("L", "1", "LA"):
        grayscale = True

    elif img.mode == "RGB":
        arr = np.asarray(img)

        grayscale = (
            np.array_equal(arr[:, :, 0], arr[:, :, 1])
            and np.array_equal(arr[:, :, 1], arr[:, :, 2])
        )

    else:
        grayscale = False

    # Small grayscale images -> Fashion-MNIST
    if grayscale and width <= 64 and height <= 64:
        return "fashion_mnist"

    # All other images -> Real-World
    return "real_world"


# -------------------------------
# Fashion-MNIST preprocessing
# -------------------------------

def preprocess_mnist(img):

    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")

        background = Image.new(
            "RGBA",
            img.size,
            (255, 255, 255, 255)
        )

        img = Image.alpha_composite(background, img)

    img = img.convert("L")

    if np.asarray(img).mean() > 127:
        img = ImageOps.invert(img)

    img = ImageOps.pad(
        img,
        (max(img.size), max(img.size)),
        color=0
    )

    img = img.resize(
        (28, 28),
        Image.Resampling.LANCZOS
    )

    arr = np.asarray(
        img,
        dtype=np.float32
    ) / 255.0

    return arr.reshape(1, 28, 28, 1)


# -------------------------------
# Real-world preprocessing
# -------------------------------

def preprocess_real(img):

    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")

        background = Image.new(
            "RGBA",
            img.size,
            (255, 255, 255, 255)
        )

        img = Image.alpha_composite(background, img)

    img = img.convert("RGB")

    img = img.resize(
        (96, 96),
        Image.Resampling.BILINEAR
    )

    arr = np.asarray(
        img,
        dtype=np.float32
    ) / 255.0

    return np.expand_dims(arr, axis=0)


# -------------------------------
# Home route
# -------------------------------

@app.route("/")
def home():
    return render_template("index.html")


# -------------------------------
# Health check
# -------------------------------

@app.route("/api/health")
def health():

    return jsonify({
        "success": True,
        "mnist_loaded": True,
        "real_world_loaded": True,
        "mnist_input": list(mnist_model.input_shape),
        "real_world_input": list(real_model.input_shape)
    })


# -------------------------------
# Prediction API
# -------------------------------

@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({
            "success": False,
            "message": "No image uploaded"
        }), 400

    file = request.files["image"]

    if not file.filename or not file.filename.lower().endswith(
        (".png", ".jpg", ".jpeg")
    ):
        return jsonify({
            "success": False,
            "message": "Please upload a PNG, JPG or JPEG image"
        }), 400

    try:

        img = Image.open(io.BytesIO(file.read()))
        img = ImageOps.exif_transpose(img)
        img.load()

        # Automatically select the correct model
        model_type = detect_image_type(img)

        if model_type == "fashion_mnist":

            x = preprocess_mnist(img)
            model = mnist_model
            classes = MNIST_CLASSES
            model_name = "Fashion-MNIST CNN"

        else:

            x = preprocess_real(img)
            model = real_model
            classes = REAL_CLASSES
            model_name = "Real-World Fashion CNN"

        # -------------------------------
        # Make prediction
        # -------------------------------

        probs = model.predict(x, verbose=0)[0]

        top = int(np.argmax(probs))
        confidence = float(probs[top])

        # -------------------------------
        # Reject uncertain predictions
        # -------------------------------

        if confidence < CONFIDENCE_THRESHOLD:

            print(
                f"Uncertain prediction: "
                f"{model_name} | "
                f"confidence={confidence:.2%}"
            )

            return jsonify({
                "success": True,
                "recognized": False,
                "prediction": "I couldn't recognize this image.",
                "model_used": model_name,
                "model_type": model_type
            })

        # -------------------------------
        # Return recognized prediction
        # -------------------------------

        print(
            f"Recognized: {classes[top]} | "
            f"{model_name} | "
            f"confidence={confidence:.2%}"
        )

        return jsonify({
            "success": True,
            "recognized": True,
            "prediction": classes[top],
            "model_used": model_name,
            "model_type": model_type
        })

    except Exception as exc:

        return jsonify({
            "success": False,
            "message": f"Prediction error: {exc}"
        }), 500


# -------------------------------
# File size error
# -------------------------------

@app.errorhandler(413)
def too_large(error):

    return jsonify({
        "success": False,
        "message": "Maximum image size is 10 MB"
    }), 413


# -------------------------------
# Run Flask
# -------------------------------

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5001,
        debug=False,
        use_reloader=False
    )
