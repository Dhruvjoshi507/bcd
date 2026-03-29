from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
import shutil
import os
import cv2
import uuid
from fastapi.staticfiles import StaticFiles
import time

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# -----------------------------
# Folders
# -----------------------------
UPLOAD_FOLDER = "uploads"
OUTPUT_FOLDER = "outputs"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)
# Static folder for outputs
app.mount("/outputs", StaticFiles(directory="outputs"), name="outputs")

# -----------------------------
# Load models (only once)
# -----------------------------
model_n = YOLO("models/yolov8n.pt")
model_s = YOLO("models/yolov8s.pt")
model_m = YOLO("models/yolov8m.pt")
model_seg = YOLO("models/yolov8n-seg.pt")  


def run_segmentation_model(model, image_path, model_name):

    start = time.time()

    results = model(image_path, conf=0.5)

    end = time.time()
    inference_time = end - start

    r = results[0]

    boxes = r.boxes
    classes = r.names

    rbc = 0
    wbc = 0
    platelets = 0

    for box in boxes:
        cls = int(box.cls[0])
        label = classes[cls]

        if label == "RBC":
            rbc += 1
        elif label == "WBC":
            wbc += 1
        elif label == "Platelets":
            platelets += 1

    # Save segmentation output (it already includes masks)
    output_path = f"outputs/{model_name}_{uuid.uuid4()}.jpg"
    annotated = r.plot()   # includes masks automatically
    cv2.imwrite(output_path, annotated)

    return {
        "model": model_name,
        # "type": "segmentation",   # 👈 IMPORTANT for frontend
        "counts": {
            "RBC": rbc,
            "WBC": wbc,
            "Platelets": platelets
        },
        "inference_time_seconds": round(inference_time, 4),
        "image_url": f"http://127.0.0.1:8000/{output_path}"
    }

def get_segmentation_metrics(model, name):
    metrics = model.val(data="dataset_seg/data_seg.yaml", verbose=False)

    return {
        "model": name,
        # "type": "segmentation",
        "precision": round(float(metrics.box.p.mean()), 4),
        "recall": round(float(metrics.box.r.mean()), 4),
        "mAP50": round(float(metrics.box.map50), 4),
        "mAP50_95": round(float(metrics.box.map), 4)
    }
# -----------------------------
# Validation Metrics Function
# -----------------------------
def get_model_metrics(model, name):
    metrics = model.val(data="dataset/data.yaml", verbose=False)

    precision = metrics.box.p.mean()
    recall = metrics.box.r.mean()
    map50 = metrics.box.map50
    map5095 = metrics.box.map

    # Avoid division by zero
    f1 = (2 * precision * recall) / (precision + recall) if (precision + recall) > 0 else 0

    return {
        "model": name,
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "mAP50": round(float(map50), 4),
        "mAP50_95": round(float(map5095), 4),
        "f1_score": round(float(f1), 4)
    }

# -----------------------------
# Run validation once (IMPORTANT)
# -----------------------------
print("Running validation for all models...")

metrics_n = get_model_metrics(model_n, "yolov8n")
metrics_s = get_model_metrics(model_s, "yolov8s")
metrics_m = get_model_metrics(model_m, "yolov8m")
seg_metrics = get_segmentation_metrics(model_seg, "yolov8n-seg")

all_metrics = [metrics_n, metrics_s, metrics_m,seg_metrics]
# all_metrics = [metrics_n, metrics_s, metrics_m]

print("Validation complete!")



# -----------------------------
# Inference Function
# -----------------------------
def run_model(model, image_path, model_name):

    start = time.time()

    results = model(image_path, conf=0.5)

    end = time.time()
    inference_time = end - start

    r = results[0]

    boxes = r.boxes
    classes = r.names

    rbc = 0
    wbc = 0
    platelets = 0

    for box in boxes:
        cls = int(box.cls[0])
        label = classes[cls]

        if label == "RBC":
            rbc += 1
        elif label == "WBC":
            wbc += 1
        elif label == "Platelets":
            platelets += 1

    # Save annotated image
    output_path = f"{OUTPUT_FOLDER}/{model_name}_{uuid.uuid4()}.jpg"
    annotated = r.plot()
    cv2.imwrite(output_path, annotated)

    return {
        "model": model_name,
        "counts": {
            "RBC": rbc,
            "WBC": wbc,
            "Platelets": platelets
        },
        "inference_time_seconds": round(inference_time, 4),
        "image_url": f"http://127.0.0.1:8000/{output_path}"
    }

# -----------------------------
# API Endpoint
# -----------------------------
@app.post("/detect")
async def detect(file: UploadFile = File(...)):

    # Save uploaded image
    image_path = f"{UPLOAD_FOLDER}/{file.filename}"

    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Run all models
    result_n = run_model(model_n, image_path, "yolov8n")
    result_s = run_model(model_s, image_path, "yolov8s")
    result_m = run_model(model_m, image_path, "yolov8m")
    result_seg = run_segmentation_model(model_seg, image_path, "yolov8n-seg")

    return {
        "results": [
            result_n,
            result_s,
            result_m,
            result_seg
        ],
        "metrics": all_metrics  # 👈 for frontend comparison
    }