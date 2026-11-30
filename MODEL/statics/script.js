
/* ==========================================
   FASHION AI CLASSIFIER
   script.js — Dual Model Version
========================================== */

// ==========================================
// DOM ELEMENTS
// ==========================================

const dropArea = document.getElementById("drop-area");
const fileInput = document.getElementById("fileInput");
const previewContainer = document.getElementById("previewContainer");
const previewImage = document.getElementById("previewImage");
const fileName = document.getElementById("fileName");
const removeBtn = document.getElementById("removeBtn");
const predictBtn = document.getElementById("predictBtn");
const resultSection = document.getElementById("resultSection");

// ==========================================
// VARIABLES
// ==========================================

let selectedFile = null;
let predictionHistory = [];

// ==========================================
// OPEN FILE DIALOG
// ==========================================

dropArea.addEventListener("click", () => {
    fileInput.click();
});

// ==========================================
// FILE SELECT
// ==========================================

fileInput.addEventListener("change", (event) => {

    const file = event.target.files[0];

    if (file) {
        validateFile(file);
    }

});

// ==========================================
// DRAG EVENTS
// ==========================================

["dragenter", "dragover"].forEach(eventName => {

    dropArea.addEventListener(eventName, (e) => {

        e.preventDefault();
        e.stopPropagation();

        dropArea.classList.add("dragover");

    });

});

["dragleave", "drop"].forEach(eventName => {

    dropArea.addEventListener(eventName, (e) => {

        e.preventDefault();
        e.stopPropagation();

        dropArea.classList.remove("dragover");

    });

});

// ==========================================
// DROP IMAGE
// ==========================================

dropArea.addEventListener("drop", (e) => {

    const file = e.dataTransfer.files[0];

    if (file) {
        validateFile(file);
    }

});

// ==========================================
// FILE VALIDATION
// ==========================================

function validateFile(file) {

    const allowedTypes = [
        "image/png",
        "image/jpeg",
        "image/jpg"
    ];

    const maxSize = 10 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {

        alert("Only PNG, JPG and JPEG images are allowed.");
        return;

    }

    if (file.size > maxSize) {

        alert("Maximum file size is 10MB.");
        return;

    }

    selectedFile = file;

    // Remove old prediction when a new image is selected
    resultSection.innerHTML = "";

    showPreview(file);

}

// ==========================================
// SHOW IMAGE PREVIEW
// ==========================================

function showPreview(file) {

    const reader = new FileReader();

    reader.onload = function (event) {

        previewImage.src = event.target.result;

        fileName.textContent =
            `${file.name} (${formatFileSize(file.size)})`;

        previewContainer.classList.add("active");

        dropArea.style.display = "none";

    };

    reader.readAsDataURL(file);

}

// ==========================================
// REMOVE IMAGE
// ==========================================

removeBtn.addEventListener("click", (event) => {

    event.stopPropagation();

    selectedFile = null;

    fileInput.value = "";

    previewImage.src = "";

    fileName.textContent = "";

    previewContainer.classList.remove("active");

    dropArea.style.display = "flex";

    resultSection.innerHTML = "";

});

// ==========================================
// FORMAT FILE SIZE
// ==========================================

function formatFileSize(bytes) {

    if (bytes < 1024) {
        return bytes + " Bytes";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";

}

// ==========================================
// LOADING BUTTON
// ==========================================

function startLoading() {

    predictBtn.disabled = true;

    predictBtn.classList.add("loading");

    predictBtn.textContent = "Predicting...";

}

function stopLoading() {

    predictBtn.disabled = false;

    predictBtn.classList.remove("loading");

    predictBtn.innerHTML = `
        <i class="fa-solid fa-bolt"></i>
        Predict
    `;

}

// ==========================================
// PREDICTION API
// ==========================================

predictBtn.addEventListener("click", async () => {

    if (!selectedFile) {

        alert("Please upload an image first.");
        return;

    }

    startLoading();

    const formData = new FormData();

    formData.append("image", selectedFile);

    try {

        const response = await fetch("/predict", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {

            alert(
                data.message ||
                "Unable to process this image."
            );

            return;

        }

        // Flask determines whether the image is recognized.
        // Confidence is not displayed anywhere.

        const recognized = data.recognized !== false;

        const prediction = recognized
            ? data.prediction
            : "I couldn't recognize this image.";

        showResult(
            prediction,
            recognized,
            previewImage.src
        );

    }

    catch (error) {

        console.error("Prediction error:", error);

        alert("Unable to connect to server.");

    }

    finally {

        stopLoading();

    }

});

// ==========================================
// SHOW RESULT
// ==========================================

function showResult(prediction, recognized, imageSrc) {

    const resultTitle = recognized
        ? "Prediction Result"
        : "Image Not Recognized";

    const resultMessage = recognized
        ? "AI detected this clothing item."
        : "Please try another fashion image.";

    const badge = recognized
        ? '<span class="badge-success">Recognized</span>'
        : '<span class="badge-success">Uncertain</span>';

    resultSection.innerHTML = `

        <div class="result-card active">

            <div class="result-header">

                <h2>${resultTitle}</h2>

                ${badge}

            </div>

            <div class="prediction-box">

                <img
                    id="resultImage"
                    alt="Uploaded image"
                    style="
                        width:220px;
                        height:220px;
                        object-fit:contain;
                        background:#111827;
                        border-radius:20px;
                        margin-bottom:25px;
                        border:1px solid rgba(255,255,255,.08);
                    "
                >

                <h1 id="predictionText"></h1>

                <p>${resultMessage}</p>

            </div>

            <div class="history">

                <h2>Prediction History</h2>

                <div
                    id="historyList"
                    class="history-list">
                </div>

            </div>

        </div>

    `;

    document.getElementById("resultImage").src = imageSrc;

    document.getElementById("predictionText").textContent =
        prediction;

    saveHistory(
        prediction,
        imageSrc
    );

    renderHistory();

    resultSection.scrollIntoView({
        behavior: "smooth"
    });

}

// ==========================================
// SAVE HISTORY
// ==========================================

function saveHistory(prediction, image) {

    predictionHistory.unshift({

        prediction: prediction,

        image: image,

        time: new Date().toLocaleTimeString()

    });

    // Keep only the last 5 predictions
    if (predictionHistory.length > 5) {
        predictionHistory.pop();
    }

}

// ==========================================
// RENDER HISTORY
// ==========================================

function renderHistory() {

    const historyList =
        document.getElementById("historyList");

    if (!historyList) return;

    historyList.innerHTML = "";

    predictionHistory.forEach(item => {

        const historyItem = document.createElement("div");
        historyItem.className = "history-item";

        const left = document.createElement("div");
        left.className = "history-left";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = "Previously uploaded image";

        const info = document.createElement("div");
        info.className = "history-info";

        const title = document.createElement("h3");
        title.textContent = item.prediction;

        const time = document.createElement("p");
        time.textContent = item.time;

        info.appendChild(title);
        info.appendChild(time);

        left.appendChild(image);

        historyItem.appendChild(left);

        historyList.appendChild(historyItem);

    });

}

// ==========================================
// HERO BUTTON
// ==========================================

const heroButton =
    document.querySelector(".primary-btn");

if (heroButton) {

    heroButton.addEventListener("click", () => {

        const uploadSection =
            document.querySelector(".upload-section");

        if (uploadSection) {

            uploadSection.scrollIntoView({
                behavior: "smooth"
            });

        }

    });

}

// ==========================================
// PAGE LOADED
// ==========================================

window.addEventListener("load", () => {

    console.log(
        "Fashion AI Dual-Model Classifier Ready!"
    );

});
