
# Fashion AI - Dual CNN Image Classification System

A deep learning-based fashion image classification web application
developed using TensorFlow, Keras, Flask, HTML, CSS, and JavaScript.

The project integrates two Convolutional Neural Network (CNN)
models into a single web application to classify fashion images.

## Project Overview

Fashion AI uses two trained CNN models:

1. Fashion-MNIST CNN
2. Real-World Fashion CNN

The application automatically selects a model based on the
uploaded image's properties.

Users can upload an image through the website and receive
a predicted fashion category.

## Features

- Two CNN models integrated into one Flask application
- Automatic model selection
- Image upload and drag-and-drop functionality
- Fashion category prediction
- Image preview before prediction
- Prediction history
- Confidence-based rejection of uncertain predictions
- No confidence percentages displayed to users
- Responsive web interface

## Technologies Used

### Backend
- Python
- Flask
- TensorFlow
- Keras
- NumPy
- Pillow

### Frontend
- HTML
- CSS
- JavaScript

### Model Development
- Jupyter Notebook
- Matplotlib
- Scikit-learn

## Models

### 1. Fashion-MNIST CNN

Dataset: Fashion-MNIST

Input shape: 28 x 28 x 1 (grayscale)

Test accuracy: Approximately 91.96%

Categories:

1. T-shirt/top
2. Trouser
3. Pullover
4. Dress
5. Coat
6. Sandal
7. Shirt
8. Sneaker
9. Bag
10. Ankle boot

Saved model:
models/fashion_mnist_cnn.keras

### 2. Real-World Fashion CNN

Dataset: Real-world fashion images (Myntra dataset)

Input shape: 96 x 96 x 3 (RGB)

Test accuracy: Approximately 79.41%

Categories:

1. T-shirt / Top
2. Trouser
3. Pullover
4. Dress
5. Coat
6. Sandal
7. Shirt
8. Sneaker
9. Bag
10. Heels

Saved model:
models/real_world_fashion_cnn.keras

## Automatic Model Selection

The application selects the appropriate model automatically.

- Small grayscale images (up to 64 x 64 pixels)
  are processed using the Fashion-MNIST CNN.

- All other images are processed using the
  Real-World Fashion CNN.

This is a rule-based selection method, not a separately
trained model-selection classifier.

## Image Preprocessing

### Fashion-MNIST

1. Convert image to grayscale.
2. Adjust image polarity when necessary.
3. Pad and resize to 28 x 28 pixels.
4. Normalize pixel values between 0 and 1.
5. Pass the image to the Fashion-MNIST CNN.

### Real-World Fashion

1. Convert image to RGB.
2. Resize to 96 x 96 pixels.
3. Normalize pixel values between 0 and 1.
4. Pass the image to the Real-World CNN.

## Confidence-Based Rejection

The application uses a confidence threshold of 70%.

- Confidence >= 70%: Display the predicted category.
- Confidence < 70%: Display "I couldn't recognize this image."

Confidence percentages are not displayed on the website.

Important limitation:
A CNN can still make an incorrect prediction with high
confidence. Therefore, this threshold does not guarantee
reliable detection of non-fashion images.

## Project Structure

MODEL/
|
|-- models/
|   |-- fashion_mnist_cnn.keras
|   |-- real_world_fashion_cnn.keras
|
|-- statics/
|   |-- JavaScript, CSS and website assets
|
|-- templates/
|   |-- index.html
|
|-- model.ipynb
|-- real_model.ipynb
|-- both_app.ipynb
|-- both_app.py
|-- requirements.txt
|-- README.md

## Installation

### Step 1: Clone the repository

git clone YOUR_REPOSITORY_URL

cd MODEL

### Step 2: Create a virtual environment

python -m venv venv

### Step 3: Activate the environment

Windows:

venv\Scripts\activate

macOS/Linux:

source venv/bin/activate

### Step 4: Install dependencies

pip install -r requirements.txt

### Step 5: Verify trained models

Ensure the following files exist:

models/fashion_mnist_cnn.keras
models/real_world_fashion_cnn.keras

### Step 6: Run the Flask application

python both_app.py

### Step 7: Open the website

http://127.0.0.1:5001

## How It Works

1. User uploads an image.
2. JavaScript sends the image to Flask using the /predict API.
3. Flask checks the image's size and color mode.
4. Flask selects the appropriate CNN model.
5. The image is preprocessed.
6. The CNN generates class probabilities.
7. Flask checks the highest probability against the threshold.
8. The website displays either the predicted category
   or an image-not-recognized message.

## API Endpoints

GET /

Displays the main website.

POST /predict

Accepts an uploaded image and returns a JSON prediction.

GET /api/health

Returns model-loading status and input shapes.

## Model Training

The training and development notebooks are included:

- model.ipynb - Fashion-MNIST CNN development
- real_model.ipynb - Real-world fashion CNN development
- both_app.ipynb - Dual-model Flask integration

The trained models are loaded by the Flask application.
Retraining is not required to run the website.

## Limitations

- The models classify only their predefined fashion categories.
- Some unrelated images may receive incorrect predictions.
- Confidence-based rejection is not a reliable unknown-object detector.
- Automatic model selection relies on image properties.
- Classification accuracy depends on the input image quality.

## Future Improvements

- Train an unknown/non-fashion category.
- Improve rejection of out-of-distribution images.
- Expand the number of fashion categories.
- Improve automatic model selection.
- Deploy the application online.

## Conclusion

Fashion AI demonstrates how multiple CNN models can be
integrated into a single Flask web application.

The project combines image preprocessing, deep learning,
automatic model selection, and frontend-backend communication
to provide fashion image classification through a web interface.
