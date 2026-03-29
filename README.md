# Blood Cell Detection (BCD)

Blood Cell Detection (BCD) is a full-stack web application designed to automatically detect and count Red Blood Cells (RBC), White Blood Cells (WBC), and Platelets from microscopic blood smear images. It utilizes state-of-the-art YOLOv8 object detection models (Nano, Small, and Medium) to provide comparative results, allowing users to assess the trade-off between inference speed and accuracy.

## 🚀 Project Workflow

1. **Image Upload:** The user opens the web platform and uploads a microscopic blood smear image via drag-and-drop or file selection.
2. **API Request:** The React frontend sends the image to the FastAPI backend via a `POST /detect` request using `multipart/form-data`.
3. **Image Processing:** 
    - The backend saves the uploaded image temporarily in the `uploads/` directory.
    - The image is processed sequentially by three pre-loaded YOLOv8 models (`yolov8n`, `yolov8s`, `yolov8m`).
4. **Object Detection:**
    - Each model identifies and localizes bounding boxes for RBCs, WBCs, and Platelets.
    - Inference time and object counts are recorded.
    - Annotated images with bounding boxes are generated and saved in the `outputs/` directory.
5. **Response Delivery:** The backend aggregates the results from all three models and returns them as a structured JSON response to the frontend.
6. **Result Visualization:** The frontend updates the UI, displaying the annotated images, cell counts, and inference times in a tabbed interface for easy comparison.

## 📊 Data Flow Diagram

```mermaid
graph TD
    A([User]) -->|Uploads Image| B(React Frontend)
    B -->|POST /detect API| C[FastAPI Backend]
    
    subgraph Server-Side Processing
        C -->|Saves original| D[(uploads/)]
        C -->|Runs Inference| E{YOLOv8 Models}
        
        E -->|yolov8n.pt| F[Model Nano]
        E -->|yolov8s.pt| G[Model Small]
        E -->|yolov8m.pt| H[Model Medium]
        
        F -.->|Calculates counts & time| I[Aggregator]
        G -.->|Calculates counts & time| I
        H -.->|Calculates counts & time| I
        
        F -->|Saves annotated img| J[(outputs/)]
        G -->|Saves annotated img| J
        H -->|Saves annotated img| J
    end
    
    J -.->|Serves Static Files| C
    I -->|JSON Response| B
    B -->|Displays UI| A
```

## 💻 Tech Stack & Code Overview

### Backend (Detail)

The backend is a robust RESTful API built with **FastAPI** to handle image processing and ML model inference.

- **FastAPI:** Provides the core web framework. It handles CORS, static file serving (for compiled annotated outputs), and asynchronous endpoints.
- **Ultralytics YOLO:** Used for loading the `.pt` weights and executing inference. Three variations (Nano, Small, Medium) are loaded at startup into memory to prevent cold-start delays.
- **OpenCV & Python Built-ins:** Used for manipulating images (e.g., drawing bounding boxes via `results[0].plot()`), managing file savings, and timing the model inference.

**Core File: `server/main.py`**
- Configures CORS to accept frontend requests.
- Mounts `/outputs` directory as a static file server to expose annotated images via URLs.
- Preloads `yolov8n.pt`, `yolov8s.pt`, and `yolov8m.pt` via `ultralytics.YOLO`.
- Provides the core function `run_model()` which takes a model, image path, and name, executing `.predict()`. It computes inference time, aggregates classes (RBC, WBC, Platelets), and saves the plotted image using UUID.
- Exposes `@app.post("/detect")` endpoint which writes the multipart file locally, calls the three models, and encapsulates the JSON results.

### Frontend

The frontend is a modern Single Page Application (SPA) built with **React** and **Vite**.

- **React & Tailwind CSS:** Provides a sleek, responsive, glassmorphism-inspired UI with dark mode accents.
- **Framer Motion:** Adds subtle micro-animations (e.g., layout changes, transitions) for a premium user experience.
- **Axios:** Handles HTTP REST integration with the backend.
- **Lucide React:** Supplies crisp, modern icons.

**Core File: `client/src/App.jsx`**
- Manages local state for uploaded files, API loading status, and UI tabs.
- Includes a drag-and-drop zone with a unified image preview.
- The `analyzeImage` function encapsulates the `FormData` creation and Axios API call.
- Renders a visually appealing tabbed container allowing the user to switch context between YOLOv8 Nano, Small, and Medium results—showing exact counts and bounding-box annotated images dynamically.

## 🛠️ Setup & Run Instructions

### Backend Setup
1. Navigate to the `server/` directory.
2. Create a virtual environment and activate it: `python -m venv venv`
3. Install dependencies: `pip install -r requirements.txt`
4. Ensure the pre-trained weights (`yolov8n.pt`, `yolov8s.pt`, `yolov8m.pt`) are placed in `server/models/`.
5. Start the API server: `uvicorn main_val:app --reload`

### Frontend Setup
1. Navigate to the `client/` directory.
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`
4. Access the application typically via `http://localhost:5173`.
