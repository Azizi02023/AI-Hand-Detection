"""
Configuration file for the Hand Detection System
Centralized settings for easy customization
"""

# Server Configuration
SERVER_HOST = "0.0.0.0"
SERVER_PORT = 8000
SERVER_RELOAD = False  # Set to True for development

# Hand Detection Configuration
MAX_NUM_HANDS = 2  # Maximum number of hands to detect (1 or 2)
MIN_DETECTION_CONFIDENCE = 0.7  # Minimum confidence for hand detection (0.0 - 1.0)
MIN_TRACKING_CONFIDENCE = 0.5  # Minimum confidence for hand tracking (0.0 - 1.0)

# Image Processing Configuration
JPEG_QUALITY = 60  # Quality of processed images sent to client (1-100) - Lower = Faster

# Performance Configuration
MAX_FPS = 60  # Maximum frames per second to process

# Logging Configuration
LOG_LEVEL = "INFO"  # DEBUG, INFO, WARNING, ERROR, CRITICAL

# WebSocket Configuration
WS_PING_INTERVAL = 20  # Seconds between ping messages
WS_PING_TIMEOUT = 20  # Seconds to wait for pong response

# Static Files
STATIC_DIR = "static"
