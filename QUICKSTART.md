# Quick Start Guide

## Installation (5 minutes)

### 1. Install Python Dependencies

Open PowerShell/Terminal in the project directory:

```powershell
# Navigate to project
cd "d:\Projects\AI Project"

# Create virtual environment (optional but recommended)
python -m venv venv
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Start the Server

```powershell
# Navigate to backend folder
cd backend

# Run the server
python server.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### 3. Open the Application

Open your browser and go to:
```
http://localhost:8000
```

### 4. Start Detection

1. Click **"Start Detection"** button
2. Allow camera access
3. Show your hands to the camera
4. See real-time finger counting!

## Quick Commands

### Windows PowerShell

```powershell
# Full setup and run
cd "d:\Projects\AI Project"
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
cd backend
python server.py
```

### Linux/Mac

```bash
# Full setup and run
cd "/path/to/AI Project"
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd backend
python server.py
```

## Testing the System

### Test 1: Single Hand
- Show one hand with different finger counts (1-5)
- Verify the count is accurate

### Test 2: Two Hands
- Show both hands
- Verify each hand is counted separately
- Check that total sum is correct

### Test 3: Dynamic Gestures
- Change finger positions in real-time
- Verify smooth updates

## Troubleshooting

### Server won't start
```powershell
# Check if port 8000 is in use
netstat -ano | findstr :8000

# Kill the process if needed
taskkill /PID <process_id> /F
```

### Camera not working
- Check browser permissions (usually top-left of address bar)
- Try a different browser (Chrome recommended)
- Ensure no other app is using the camera

### Dependencies installation fails
```powershell
# Upgrade pip first
python -m pip install --upgrade pip

# Then install requirements
pip install -r requirements.txt
```

### Import errors
```powershell
# Ensure you're in the backend directory
cd backend

# Verify Python can find modules
python -c "import mediapipe; print('MediaPipe OK')"
python -c "import cv2; print('OpenCV OK')"
```

## Performance Tips

- **Good lighting** improves detection accuracy
- **Plain background** reduces false positives
- **Keep hands in frame** for best results
- **Stable camera position** reduces jitter

## Next Steps

- Read `README.md` for detailed documentation
- Check `FINGER_COUNTING_LOGIC.md` for algorithm details
- Experiment with different hand gestures
- Customize the UI in `static/styles.css`

Enjoy! 🚀
