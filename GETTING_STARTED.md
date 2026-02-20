# 🚀 GETTING STARTED - AI Hand Detection System

Welcome! This guide will get you up and running in **5 minutes**.

---

## 📋 Prerequisites

Before you begin, ensure you have:

- ✅ **Python 3.9 or higher** installed
  - Check: `python --version` or `py --version`
  - Download: https://www.python.org/downloads/

- ✅ **Modern web browser** (Chrome, Firefox, Edge, Safari)
  - Chrome recommended for best compatibility

- ✅ **Webcam/Camera** access
  - Built-in or external camera

- ✅ **Internet connection** (for Google Fonts)

---

## ⚡ Quick Start (Fastest Method)

### Windows

1. **Open PowerShell** in the project directory
2. **Run the automation script:**
   ```powershell
   .\run.ps1
   ```
3. **Wait** for setup to complete (2-3 minutes first time)
4. **Open browser** to http://localhost:8000
5. **Click "Start Detection"** and allow camera access
6. **Show your hands** to the camera! 🎉

### Linux/Mac

1. **Open Terminal** in the project directory
2. **Make script executable:**
   ```bash
   chmod +x run.sh
   ```
3. **Run the automation script:**
   ```bash
   ./run.sh
   ```
4. **Wait** for setup to complete (2-3 minutes first time)
5. **Open browser** to http://localhost:8000
6. **Click "Start Detection"** and allow camera access
7. **Show your hands** to the camera! 🎉

---

## 📖 Manual Setup (Step-by-Step)

If you prefer manual control or the script doesn't work:

### Step 1: Navigate to Project

```powershell
cd "d:\Projects\AI Project"
```

### Step 2: Create Virtual Environment (Optional but Recommended)

**Windows:**
```powershell
py -m venv venv
.\venv\Scripts\activate
```

**Linux/Mac:**
```bash
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` in your terminal prompt.

### Step 3: Install Dependencies

```powershell
pip install -r requirements.txt
```

This will install:
- FastAPI (web framework)
- Uvicorn (server)
- MediaPipe (AI hand detection)
- OpenCV (image processing)
- NumPy (numerical computing)
- WebSockets (real-time communication)

**Expected time:** 2-3 minutes

### Step 4: Start the Server

```powershell
cd backend
python server.py
```

You should see:
```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

### Step 5: Open the Application

1. Open your web browser
2. Navigate to: **http://localhost:8000**
3. You should see the AI Hand Detection interface

### Step 6: Start Detection

1. Click the **"Start Detection"** button
2. Allow camera access when prompted
3. Show your hand(s) to the camera
4. Watch the magic happen! ✨

---

## 🎯 Using the Application

### Interface Overview

```
┌─────────────────────────────────────────────────────┐
│  🤚 AI Hand Detection                               │
│  Real-time Finger Counting with MediaPipe           │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────────────────┐  ┌──────────────────┐    │
│  │                     │  │  Total Fingers   │    │
│  │   Video Feed        │  │       5          │    │
│  │   with Landmarks    │  ├──────────────────┤    │
│  │                     │  │  Hands Detected  │    │
│  │                     │  │       2          │    │
│  └─────────────────────┘  ├──────────────────┤    │
│                           │  Hand Details    │    │
│  [Start] [Stop]           │  👈 Left: 2      │    │
│                           │  👉 Right: 3     │    │
│                           └──────────────────┘    │
└─────────────────────────────────────────────────────┘
```

### Controls

- **Start Detection**: Begins camera capture and AI processing
- **Stop Detection**: Stops the system and releases camera

### Statistics Display

- **Total Fingers**: Sum of all fingers from all detected hands
- **Hands Detected**: Number of hands currently visible (0, 1, or 2)
- **Hand Details**: Individual finger count per hand with left/right label
- **FPS**: Frames processed per second
- **Latency**: Time delay in milliseconds

---

## 🧪 Testing the System

### Test 1: Single Hand Counting

1. Show **one hand** to the camera
2. Try different finger counts:
   - ✊ **Fist** → Should show **0**
   - ☝️ **One finger** → Should show **1**
   - ✌️ **Peace sign** → Should show **2**
   - 🤟 **Three fingers** → Should show **3**
   - 🖖 **Four fingers** → Should show **4**
   - ✋ **Open hand** → Should show **5**

### Test 2: Two Hands

1. Show **both hands** to the camera
2. Try different combinations:
   - Left: 2 fingers, Right: 3 fingers → Total: **5**
   - Left: 5 fingers, Right: 5 fingers → Total: **10**
   - Left: 0 fingers, Right: 4 fingers → Total: **4**

### Test 3: Dynamic Changes

1. Start with a fist (0 fingers)
2. Slowly extend fingers one by one
3. Watch the count update in real-time
4. Try switching between different hand poses quickly

---

## 💡 Tips for Best Results

### Lighting
- ✅ Use **bright, even lighting**
- ✅ Avoid backlighting (light behind you)
- ✅ Natural daylight works best
- ❌ Avoid shadows on hands

### Background
- ✅ Use a **plain background** if possible
- ✅ Solid colors work best
- ❌ Avoid busy patterns
- ❌ Avoid similar skin tones in background

### Hand Position
- ✅ Keep hands **clearly visible**
- ✅ Face palms toward camera
- ✅ Keep hands **within frame**
- ✅ Separate fingers clearly
- ❌ Don't overlap hands too much

### Camera
- ✅ Position camera at **eye level**
- ✅ Keep camera **stable**
- ✅ Ensure camera is **clean**
- ✅ Use **good resolution** (720p or higher)

---

## 🐛 Common Issues & Solutions

### Issue: "Python not found"

**Solution:**
```powershell
# Try these commands to find Python:
python --version
python3 --version
py --version

# If none work, install Python from:
# https://www.python.org/downloads/
```

### Issue: "Module not found" errors

**Solution:**
```powershell
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Or install individually:
pip install fastapi uvicorn mediapipe opencv-python numpy websockets
```

### Issue: Camera permission denied

**Solution:**
1. Click the **camera icon** in browser address bar
2. Select **"Allow"** for camera access
3. **Refresh** the page
4. Try a **different browser** (Chrome recommended)

### Issue: Black screen or no video

**Solution:**
1. Check if **another app** is using the camera
2. Close other apps (Zoom, Skype, etc.)
3. **Restart browser**
4. Try **different camera** (if you have multiple)

### Issue: Fingers counted incorrectly

**Solution:**
1. **Improve lighting** (brighter is better)
2. Use **plain background**
3. Keep hands **fully visible**
4. **Separate fingers** clearly
5. Ensure hands are **upright** (not tilted)

### Issue: Low FPS or laggy

**Solution:**
1. **Close other applications**
2. Reduce video quality in settings
3. Use a **more powerful device**
4. Check CPU usage (should be <50%)

### Issue: Server won't start

**Solution:**
```powershell
# Check if port 8000 is already in use
netstat -ano | findstr :8000

# If something is using it, either:
# 1. Stop that application, or
# 2. Change port in backend/config.py:
#    SERVER_PORT = 8001
```

---

## ⚙️ Customization

### Change Detection Confidence

Edit `backend/config.py`:
```python
MIN_DETECTION_CONFIDENCE = 0.8  # Higher = stricter (0.0 - 1.0)
MIN_TRACKING_CONFIDENCE = 0.6   # Higher = more stable (0.0 - 1.0)
```

### Change Frame Rate

Edit `backend/config.py`:
```python
MAX_FPS = 20  # Lower = better performance, less smooth
```

### Change Image Quality

Edit `backend/config.py`:
```python
JPEG_QUALITY = 70  # Lower = better performance, lower quality (1-100)
```

### Change Server Port

Edit `backend/config.py`:
```python
SERVER_PORT = 8001  # Use different port
```

Then access at: http://localhost:8001

---

## 📱 Mobile Usage

### iOS (iPhone/iPad)

1. Ensure you're on the **same WiFi network** as the server
2. Find your computer's **IP address**:
   ```powershell
   ipconfig  # Look for IPv4 Address
   ```
3. On your iPhone, open Safari
4. Navigate to: `http://YOUR_IP:8000`
   - Example: `http://192.168.1.100:8000`
5. Allow camera access
6. Start detection!

**Note:** iOS Safari may require HTTPS in some cases.

### Android

1. Same steps as iOS
2. Use **Chrome browser** for best results
3. Navigate to: `http://YOUR_IP:8000`

---

## 🛑 Stopping the Server

### Method 1: Keyboard Shortcut
Press **Ctrl+C** in the terminal where the server is running

### Method 2: Close Terminal
Simply close the terminal window

### Method 3: Task Manager (if frozen)
1. Open Task Manager (Ctrl+Shift+Esc)
2. Find "Python" process
3. Click "End Task"

---

## 📚 Next Steps

Once you have the system running:

1. **Read the Documentation**
   - `README.md` - Full project documentation
   - `FINGER_COUNTING_LOGIC.md` - How the algorithm works
   - `ARCHITECTURE.md` - System design and architecture

2. **Experiment**
   - Try different hand gestures
   - Test with different lighting
   - Try on mobile devices
   - Customize the settings

3. **Extend the System**
   - Add new gestures
   - Implement gesture recognition
   - Add recording functionality
   - Create custom UI themes

4. **Deploy to Production**
   - Set up HTTPS
   - Add authentication
   - Deploy to cloud (AWS, Azure, GCP)
   - Use Docker for containerization

---

## 🎓 Learning Resources

### Understanding the Code

- **Backend**: Start with `backend/server.py`
- **AI Logic**: Read `backend/hand_detector.py`
- **Frontend**: Check `static/app.js`
- **Styling**: Explore `static/styles.css`

### MediaPipe Documentation

- Official Docs: https://google.github.io/mediapipe/
- Hand Detection: https://google.github.io/mediapipe/solutions/hands

### FastAPI Documentation

- Official Docs: https://fastapi.tiangolo.com/
- WebSockets: https://fastapi.tiangolo.com/advanced/websockets/

---

## ✅ Success Checklist

Before you finish, make sure:

- [ ] Server starts without errors
- [ ] Browser opens to localhost:8000
- [ ] Camera permission granted
- [ ] Video feed displays
- [ ] Hands are detected
- [ ] Fingers are counted correctly
- [ ] Both hands work
- [ ] Total sum is correct
- [ ] FPS is reasonable (>15)
- [ ] No lag or freezing

---

## 🎉 You're Ready!

Congratulations! You now have a fully functional AI hand detection system.

**Enjoy exploring the world of computer vision and AI!** 🚀

---

## 📞 Quick Reference Card

```
┌─────────────────────────────────────────────┐
│  🚀 QUICK REFERENCE                         │
├─────────────────────────────────────────────┤
│  Start Server:                              │
│    cd backend                               │
│    python server.py                         │
│                                             │
│  Access App:                                │
│    http://localhost:8000                    │
│                                             │
│  Stop Server:                               │
│    Ctrl+C                                   │
│                                             │
│  Configuration:                             │
│    backend/config.py                        │
│                                             │
│  Documentation:                             │
│    README.md                                │
│    QUICKSTART.md                            │
│    FINGER_COUNTING_LOGIC.md                 │
│    ARCHITECTURE.md                          │
│                                             │
│  Troubleshooting:                           │
│    See "Common Issues" section above        │
└─────────────────────────────────────────────┘
```

---

**Happy Hand Detecting! 👋**
