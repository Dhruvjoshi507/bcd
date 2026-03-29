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
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
UPLOAD_FOLDER = "uploads"
OUTPUT_FOLDER = "outputs"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)
app.mount("/outputs", StaticFiles(directory="outputs"), name="outputs")

# Load models once (very important for speed)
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
        "type": "segmentation",   # 👈 IMPORTANT for frontend
        "counts": {
            "RBC": rbc,
            "WBC": wbc,
            "Platelets": platelets
        },
        "inference_time_seconds": round(inference_time, 4),
        "image_url": f"http://127.0.0.1:8000/{output_path}"
    }

#example for val
# print(model_n.val(data="dataset/data.yaml"))
models = [
    "models/yolov8n.pt",
    "models/yolov8s.pt",
    "models/yolov8m.pt"
]   




# def run_model(model, image_path, model_name):

#     results = model(image_path)

#     r = results[0]

#     boxes = r.boxes
#     classes = r.names

#     detections = []

#     for box in boxes:
#         cls = int(box.cls[0])
#         conf = float(box.conf[0])
#         xyxy = box.xyxy[0].tolist()

#         detections.append({
#             "class": classes[cls],
#             "confidence": conf,
#             "bbox": xyxy
#         })

#     # Save annotated image
#     output_path = f"{OUTPUT_FOLDER}/{model_name}_{uuid.uuid4()}.jpg"
#     annotated = r.plot()
#     cv2.imwrite(output_path, annotated)

#     return {
#         "model": model_name,
#         "detections": detections,
#         "image_url": f"http://127.0.0.1:8000/{output_path}"
#     }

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
    output_path = f"outputs/{model_name}_{uuid.uuid4()}.jpg"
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

@app.post("/detect")
async def detect(file: UploadFile = File(...)):

    # Save uploaded image
    image_path = f"{UPLOAD_FOLDER}/{file.filename}"

    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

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
        ]
    }