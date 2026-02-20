"""
FastAPI WebSocket Server for Real-time Hand Detection
Handles video frame streaming and processing
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import cv2
import numpy as np
import base64
import json
from hand_detector import HandDetector
import logging
import config

# Configure logging
logging.basicConfig(level=getattr(logging, config.LOG_LEVEL))
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(title="AI Hand Detection System", version="1.0.0")

# Mount static files (go up one directory to access static folder)
import os
static_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), config.STATIC_DIR)
app.mount("/static", StaticFiles(directory=static_path), name="static")

# Initialize hand detector
hand_detector = HandDetector(
    max_num_hands=config.MAX_NUM_HANDS,
    min_detection_confidence=config.MIN_DETECTION_CONFIDENCE,
    min_tracking_confidence=config.MIN_TRACKING_CONFIDENCE
)


@app.get("/", response_class=HTMLResponse)
async def get_index():
    """Serve the main HTML page."""
    html_path = os.path.join(static_path, "index.html")
    with open(html_path, "r", encoding="utf-8") as f:
        return f.read()


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for real-time hand detection.
    Receives video frames, processes them, and sends back results.
    """
    await websocket.accept()
    logger.info("WebSocket connection established")
    
    try:
        while True:
            # Receive data from client
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message.get("type") == "frame":
                # Extract base64 encoded image
                image_data = message.get("image")
                
                if image_data:
                    # Decode base64 image
                    image_bytes = base64.b64decode(image_data.split(',')[1])
                    nparr = np.frombuffer(image_bytes, np.uint8)
                    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                    
                    if frame is not None:
                        # Process frame with hand detector
                        annotated_frame, hand_data_list = hand_detector.detect_hands(frame)
                        
                        # Calculate total finger count
                        total_fingers = sum(hand['finger_count'] for hand in hand_data_list)
                        
                        # Encode processed frame back to base64
                        _, buffer = cv2.imencode('.jpg', annotated_frame, 
                                                [cv2.IMWRITE_JPEG_QUALITY, config.JPEG_QUALITY])
                        processed_image = base64.b64encode(buffer).decode('utf-8')
                        
                        # Prepare response
                        response = {
                            "type": "result",
                            "image": f"data:image/jpeg;base64,{processed_image}",
                            "hands": hand_data_list,
                            "total_fingers": total_fingers,
                            "hand_count": len(hand_data_list)
                        }
                        
                        # Send response back to client
                        await websocket.send_text(json.dumps(response))
                    else:
                        logger.warning("Failed to decode frame")
                        
    except WebSocketDisconnect:
        logger.info("WebSocket connection closed")
    except Exception as e:
        logger.error(f"Error in WebSocket: {str(e)}")
        try:
            await websocket.close()
        except:
            pass


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on server shutdown."""
    hand_detector.close()
    logger.info("Hand detector closed")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app, 
        host=config.SERVER_HOST, 
        port=config.SERVER_PORT, 
        log_level=config.LOG_LEVEL.lower(),
        reload=config.SERVER_RELOAD
    )
