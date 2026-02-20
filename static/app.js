/**
 * AI Hand Detection System - TensorFlow.js Implementation
 * Uses TensorFlow.js HandPose model for accurate hand landmark detection
 */

class HandDetectionApp {
    constructor() {
        // DOM Elements
        this.webcam = document.getElementById('webcam');
        this.outputCanvas = document.getElementById('output-canvas');
        this.processedFrame = document.getElementById('processed-frame');
        this.statusOverlay = document.getElementById('status-overlay');
        this.statusText = document.getElementById('status-text');
        this.startBtn = document.getElementById('start-btn');
        this.stopBtn = document.getElementById('pause-btn');
        this.clearHistoryBtn = document.getElementById('clear-history-btn');
        this.connectionStatus = document.getElementById('connection-status');
        this.totalFingersEl = document.getElementById('total-fingers');
        this.handCountEl = document.getElementById('hand-count');
        this.handInfoEl = document.getElementById('hand-info');
        this.fpsEl = document.getElementById('fps');
        this.latencyEl = document.getElementById('latency');
        this.totalDetectionsEl = document.getElementById('total-detections');
        this.historyCountEl = document.getElementById('history-count');
        this.historyListEl = document.getElementById('history-list');

        // State
        this.isRunning = false;
        this.isPaused = false;
        this.stream = null;
        this.animationFrameId = null;
        this.detector = null;

        // Detection history
        this.detectionHistory = [];
        this.maxHistorySize = 100;
        this.totalDetections = 0;

        // Performance tracking
        this.frameCount = 0;
        this.lastFpsUpdate = Date.now();
        this.lastFrameTime = Date.now();
        this.fps = 0;
        this.latency = 0;

        // Canvas context
        this.ctx = this.outputCanvas.getContext('2d');

        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.startBtn.addEventListener('click', () => this.start());
        this.stopBtn.addEventListener('click', () => this.togglePause());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Hide the initial overlay to show the Start button
        this.hideStatus();

        console.log('🚀 AI Hand Detection App initialized');
        console.log('📦 Using Legacy HandPose model (TensorFlow.js)');
    }

    /**
     * Start the hand detection system
     */
    async start() {
        try {
            this.updateStatus('Loading HandPose model...');

            // Load legacy HandPose model (more reliable, no NaN coordinate issues)
            this.detector = await handpose.load();
            console.log('✅ Legacy HandPose model loaded successfully');

            this.updateStatus('Requesting camera access...');

            // Request webcam access
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                },
                audio: false
            });

            this.webcam.srcObject = this.stream;

            // Wait for video to be fully loaded
            await new Promise((resolve) => {
                this.webcam.onloadedmetadata = () => {
                    this.webcam.play();
                    resolve();
                };
            });

            // Wait a bit more to ensure video dimensions are set
            await new Promise(resolve => setTimeout(resolve, 500));

            // Set canvas dimensions
            this.outputCanvas.width = this.webcam.videoWidth || 640;
            this.outputCanvas.height = this.webcam.videoHeight || 480;

            console.log(`📹 Webcam initialized: ${this.outputCanvas.width}x${this.outputCanvas.height}`);

            // Show canvas directly instead of using img element
            this.outputCanvas.style.display = 'block';
            this.processedFrame.style.display = 'none';

            // Start processing
            this.isRunning = true;
            this.isPaused = false;
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
            this.clearHistoryBtn.disabled = false;

            this.hideStatus();
            this.updateConnectionStatus(true);
            this.processFrame();

            console.log('✅ Hand detection started');
        } catch (error) {
            console.error('❌ Error starting hand detection:', error);
            this.updateStatus(`Error: ${error.message}`);
        }
    }

    /**
     * Toggle pause/resume detection
     */
    togglePause() {
        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            this.stopBtn.querySelector('.btn-icon').textContent = '▶';
            this.stopBtn.querySelector('span:last-child').textContent = 'Resume Detection';
            this.updateStatus('Paused');
            this.showStatus();
            console.log('⏸️ Hand detection paused');
        } else {
            this.stopBtn.querySelector('.btn-icon').textContent = '⏸';
            this.stopBtn.querySelector('span:last-child').textContent = 'Pause Detection';
            this.hideStatus();
            console.log('▶️ Hand detection resumed');
        }
    }

    /**
     * Clear detection history
     */
    clearHistory() {
        this.detectionHistory = [];
        this.totalDetections = 0;
        this.updateHistoryDisplay();
        this.totalDetectionsEl.textContent = '0';
        console.log('🗑️ Detection history cleared');
    }

    /**
     * Process video frames with TensorFlow.js
     */
    async processFrame() {
        if (!this.isRunning) return;

        const startTime = performance.now();

        // Skip processing if paused
        if (this.isPaused) {
            this.animationFrameId = requestAnimationFrame(() => this.processFrame());
            return;
        }

        try {
            // Detect hands using legacy HandPose model
            const predictions = await this.detector.estimateHands(this.webcam);

            // Convert predictions to the expected format for compatibility
            // Legacy handpose returns landmarks as [[x,y,z], [x,y,z], ...] arrays
            // We need to convert them to [{x, y, z}, {x, y, z}, ...] objects
            const hands = predictions.map(prediction => ({
                keypoints: prediction.landmarks.map((landmark, idx) => ({
                    x: landmark[0],
                    y: landmark[1],
                    z: landmark[2],
                    name: this.getLandmarkName(idx)
                })),
                handedness: 'Unknown',  // Will be determined geometrically
                score: prediction.handInViewConfidence,
                annotations: prediction.annotations
            }));

            // Determine handedness geometrically for each hand
            hands.forEach(hand => {
                hand.handedness = this.determineHandedness(hand.keypoints);
            });

            // Draw on canvas
            this.ctx.clearRect(0, 0, this.outputCanvas.width, this.outputCanvas.height);
            this.ctx.drawImage(this.webcam, 0, 0);

            // Process and draw hands
            const handData = this.drawHands(hands);

            // Update UI
            this.updateResults(handData);

            // Calculate performance
            const endTime = performance.now();
            this.latency = Math.round(endTime - startTime);

            // Update FPS
            this.frameCount++;
            const now = Date.now();
            const fpsElapsed = now - this.lastFpsUpdate;
            if (fpsElapsed >= 1000) {
                this.fps = Math.round((this.frameCount / fpsElapsed) * 1000);
                this.frameCount = 0;
                this.lastFpsUpdate = now;
            }

            // Canvas is already displayed directly - no need for toDataURL()

        } catch (error) {
            console.error('Error processing frame:', error);
        }

        // Continue processing
        this.animationFrameId = requestAnimationFrame(() => this.processFrame());
    }

    /**
     * Draw hands and landmarks on canvas
     */
    drawHands(hands) {
        let totalFingers = 0;
        const handDataList = [];

        hands.forEach((hand, index) => {
            const keypoints = hand.keypoints;
            const handedness = hand.handedness;

            // Validate hand data
            if (!keypoints || keypoints.length < 21) {
                console.warn('Skipping hand with invalid keypoints');
                return;
            }

            // Check for NaN in score or keypoints
            if (hand.score && isNaN(hand.score)) {
                console.warn('Skipping hand with NaN score');
                return;
            }

            // Check if keypoints have valid coordinates
            const hasInvalidCoords = keypoints.some(kp => !kp || isNaN(kp.x) || isNaN(kp.y));
            if (hasInvalidCoords) {
                console.warn('⚠️ Skipping hand with invalid coordinates');
                return;
            }

            // Draw hand skeleton
            this.drawSkeleton(keypoints);

            // Draw all landmarks with enhanced visualization
            keypoints.forEach((point, i) => {
                const x = point.x;
                const y = point.y;

                // Determine if this is a fingertip
                const fingertips = [4, 8, 12, 16, 20];
                const isFingertip = fingertips.includes(i);

                // Color coding
                let color, radius;
                if (isFingertip) {
                    color = '#FFD700';  // Gold for fingertips
                    radius = 8;
                } else if (i === 0) {
                    color = '#00BFFF';  // Blue for wrist
                    radius = 10;
                } else {
                    color = '#FF1493';  // Pink for joints
                    radius = 5;
                }

                // Draw landmark
                this.ctx.beginPath();
                this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
                this.ctx.fillStyle = color;
                this.ctx.fill();
                this.ctx.strokeStyle = '#FFFFFF';
                this.ctx.lineWidth = 2;
                this.ctx.stroke();

                // Number fingertips (1-5)
                if (isFingertip) {
                    const fingerNumber = fingertips.indexOf(i) + 1;
                    this.ctx.fillStyle = '#FFFFFF';
                    this.ctx.strokeStyle = '#000000';
                    this.ctx.lineWidth = 3;
                    this.ctx.font = 'bold 16px Inter';
                    this.ctx.strokeText(fingerNumber.toString(), x - 6, y + 6);
                    this.ctx.fillText(fingerNumber.toString(), x - 6, y + 6);
                }
            });

            // Draw hand center
            const wrist = keypoints[0];
            const middleMCP = keypoints[9];
            const centerX = (wrist.x + middleMCP.x) / 2;
            const centerY = (wrist.y + middleMCP.y) / 2;

            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, 12, 0, 2 * Math.PI);
            this.ctx.fillStyle = 'rgba(0, 191, 255, 0.6)';
            this.ctx.fill();
            this.ctx.strokeStyle = '#FFFFFF';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();

            // Draw lines from center to fingertips for visual feedback
            const fingertipIndices = [4, 8, 12, 16, 20];
            this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.3)';
            this.ctx.lineWidth = 2;
            fingertipIndices.forEach(idx => {
                const tip = keypoints[idx];
                this.ctx.beginPath();
                this.ctx.moveTo(centerX, centerY);
                this.ctx.lineTo(tip.x, tip.y);
                this.ctx.stroke();
            });

            // Count fingers with handedness
            const fingerCount = this.countFingers(keypoints, handedness);
            totalFingers += fingerCount;

            // Draw large finger count display
            this.ctx.fillStyle = '#00FF00';
            this.ctx.strokeStyle = '#000000';
            this.ctx.lineWidth = 4;
            this.ctx.font = 'bold 32px Inter';
            const countText = `Fingers: ${fingerCount}`;
            const textX = wrist.x - 60;
            const textY = wrist.y - 40;
            this.ctx.strokeText(countText, textX, textY);
            this.ctx.fillText(countText, textX, textY);

            // Draw handedness label
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.strokeStyle = '#000000';
            this.ctx.lineWidth = 2;
            this.ctx.font = 'bold 18px Inter';
            this.ctx.strokeText(handedness, wrist.x - 30, wrist.y - 10);
            this.ctx.fillText(handedness, wrist.x - 30, wrist.y - 10);

            handDataList.push({
                handedness: handedness,
                finger_count: fingerCount,
                landmarks: keypoints
            });
        });

        return {
            hands: handDataList,
            hand_count: hands.length,
            total_fingers: totalFingers
        };
    }

    /**
     * Draw hand skeleton connections
     */
    drawSkeleton(keypoints) {
        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4],      // Thumb
            [0, 5], [5, 6], [6, 7], [7, 8],      // Index
            [0, 9], [9, 10], [10, 11], [11, 12], // Middle
            [0, 13], [13, 14], [14, 15], [15, 16], // Ring
            [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
            [5, 9], [9, 13], [13, 17]            // Palm
        ];

        this.ctx.strokeStyle = '#00FF00';
        this.ctx.lineWidth = 2;

        connections.forEach(([start, end]) => {
            const startPoint = keypoints[start];
            const endPoint = keypoints[end];

            this.ctx.beginPath();
            this.ctx.moveTo(startPoint.x, startPoint.y);
            this.ctx.lineTo(endPoint.x, endPoint.y);
            this.ctx.stroke();
        });
    }

    /**
     * Count extended fingers using advanced multi-method algorithm
     */
    countFingers(keypoints, handedness = 'Right') {
        let count = 0;

        // Validate keypoints
        if (!keypoints || keypoints.length < 21) {
            console.warn('Invalid keypoints:', keypoints);
            return 0;
        }

        // Check for NaN values
        const hasNaN = keypoints.some(kp => !kp || isNaN(kp.x) || isNaN(kp.y));
        if (hasNaN) {
            console.warn('Keypoints contain NaN values');
            return 0;
        }

        // === MULTI-METHOD THUMB DETECTION ===
        // Using 4 different checks with scoring system
        const thumbScore = this.detectThumb(keypoints, handedness);
        if (thumbScore >= 2) {  // At least 2 methods must agree
            count++;
        }

        // === OTHER FINGERS DETECTION ===
        // Index, Middle, Ring, Pinky
        const fingers = [
            { tip: 8, pip: 6, mcp: 5, name: 'Index' },
            { tip: 12, pip: 10, mcp: 9, name: 'Middle' },
            { tip: 16, pip: 14, mcp: 13, name: 'Ring' },
            { tip: 20, pip: 18, mcp: 17, name: 'Pinky' }
        ];

        fingers.forEach(finger => {
            const tip = keypoints[finger.tip];
            const pip = keypoints[finger.pip];
            const mcp = keypoints[finger.mcp];

            // Method 1: Distance comparison (tip farther from MCP than PIP)
            const tipDist = this.distance(tip, mcp);
            const pipDist = this.distance(pip, mcp);
            const distCheck = tipDist > pipDist * 1.15;

            // Method 2: Y-coordinate check (tip above PIP)
            const yCheck = tip.y < pip.y - 10;

            // Finger is extended if both methods agree
            if (distCheck && yCheck) {
                count++;
            }
        });

        return count;
    }

    /**
     * Multi-method thumb detection with scoring
     * Returns score (0-4) based on how many methods detect extended thumb
     */
    detectThumb(keypoints, handedness) {
        let score = 0;

        // Get relevant landmarks
        const wrist = keypoints[0];
        const thumbCMC = keypoints[1];   // Thumb base
        const thumbMCP = keypoints[2];
        const thumbIP = keypoints[3];
        const thumbTip = keypoints[4];
        const indexMCP = keypoints[5];   // For palm reference

        // === METHOD 1: Distance from Wrist ===
        // Thumb tip should be farther from wrist than thumb base
        const thumbTipWristDist = this.distance(thumbTip, wrist);
        const thumbCMCWristDist = this.distance(thumbCMC, wrist);
        if (thumbTipWristDist > thumbCMCWristDist * 1.3) {
            score++;
        }

        // === METHOD 2: Distance from Palm ===
        // Thumb tip should be farther from index MCP than thumb base
        const thumbTipIndexDist = this.distance(thumbTip, indexMCP);
        const thumbCMCIndexDist = this.distance(thumbCMC, indexMCP);
        if (thumbTipIndexDist > thumbCMCIndexDist * 0.8) {
            score++;
        }

        // === METHOD 3: Direction Check (Hand-aware) ===
        // Right hand: thumb extends to the right
        // Left hand: thumb extends to the left
        const isRightHand = handedness === 'Right';
        if (isRightHand) {
            if (thumbTip.x > thumbCMC.x) {
                score++;
            }
        } else {
            if (thumbTip.x < thumbCMC.x) {
                score++;
            }
        }

        // === METHOD 4: Height Check ===
        // Extended thumb tip is usually above CMC
        if (thumbTip.y < thumbCMC.y) {
            score++;
        }

        return score;
    }

    /**
     * Determine handedness geometrically based on landmark positions
     */
    determineHandedness(keypoints) {
        const thumbTip = keypoints[4];    // Thumb tip
        const pinkyTip = keypoints[20];   // Pinky tip

        // Video feed is NOT mirrored by default
        // Right hand: thumb is to the RIGHT of pinky
        // Left hand: thumb is to the LEFT of pinky
        if (thumbTip.x > pinkyTip.x) {
            return 'Right';
        } else {
            return 'Left';
        }
    }

    /**
     * Calculate Euclidean distance between two points
     */
    distance(p1, p2) {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Get finger name from landmark index
     */
    getFingerName(index) {
        const names = {
            4: 'Thumb',
            8: 'Index',
            12: 'Middle',
            16: 'Ring',
            20: 'Pinky'
        };
        return names[index] || '';
    }

    /**
     * Get landmark name from index (for the 21 hand landmarks)
     */
    getLandmarkName(index) {
        const names = [
            'wrist', 'thumb_cmc', 'thumb_mcp', 'thumb_ip', 'thumb_tip',
            'index_mcp', 'index_pip', 'index_dip', 'index_tip',
            'middle_mcp', 'middle_pip', 'middle_dip', 'middle_tip',
            'ring_mcp', 'ring_pip', 'ring_dip', 'ring_tip',
            'pinky_mcp', 'pinky_pip', 'pinky_dip', 'pinky_tip'
        ];
        return names[index] || `landmark_${index}`;
    }

    /**
     * Update UI with detection results
     */
    updateResults(data) {
        if (this.isPaused) return;

        // Store in history
        if (data.hand_count > 0) {
            this.addToHistory(data);
        }

        // Update total fingers
        this.totalFingersEl.textContent = data.total_fingers;
        this.totalFingersEl.style.animation = 'none';
        setTimeout(() => {
            this.totalFingersEl.style.animation = 'countUp 0.5s ease';
        }, 10);

        // Update hand count
        this.handCountEl.textContent = data.hand_count;
        this.handCountEl.style.animation = 'none';
        setTimeout(() => {
            this.handCountEl.style.animation = 'countUp 0.5s ease';
        }, 10);

        // Update hand details
        this.updateHandDetails(data.hands);

        // Update performance metrics
        this.fpsEl.textContent = this.fps;
        this.latencyEl.textContent = `${this.latency}ms`;
    }

    /**
     * Add detection to history
     */
    addToHistory(data) {
        const timestamp = new Date();
        const historyItem = {
            timestamp: timestamp,
            handCount: data.hand_count,
            totalFingers: data.total_fingers,
            hands: data.hands.map(h => ({
                handedness: h.handedness,
                fingerCount: h.finger_count
            }))
        };

        this.detectionHistory.unshift(historyItem);

        if (this.detectionHistory.length > this.maxHistorySize) {
            this.detectionHistory.pop();
        }

        this.totalDetections++;
        this.totalDetectionsEl.textContent = this.totalDetections;

        this.updateHistoryDisplay();
    }

    /**
     * Update history display
     */
    updateHistoryDisplay() {
        this.historyCountEl.textContent = `${this.detectionHistory.length} records`;

        if (this.detectionHistory.length === 0) {
            this.historyListEl.innerHTML = '<p class="history-empty">No detection history yet</p>';
            return;
        }

        this.historyListEl.innerHTML = this.detectionHistory.map((item) => {
            const timeStr = item.timestamp.toLocaleTimeString();
            const handsStr = item.hands.map(h =>
                `${h.handedness}: ${h.fingerCount}`
            ).join(', ');

            return `
                <div class="history-item">
                    <div class="history-item-content">
                        <div class="history-item-time">${timeStr}</div>
                        <div class="history-item-data">
                            <span class="history-item-hands">${handsStr}</span>
                        </div>
                    </div>
                    <div class="history-item-fingers">${item.totalFingers}</div>
                </div>
            `;
        }).join('');
    }

    /**
     * Update hand details section
     */
    updateHandDetails(hands) {
        if (!hands || hands.length === 0) {
            this.handInfoEl.innerHTML = `
                <p>No hands detected</p>
                <p class="hint">Show your hand(s) to the camera</p>
            `;
            this.handInfoEl.className = 'hand-info-empty';
            return;
        }

        this.handInfoEl.className = '';
        this.handInfoEl.innerHTML = hands.map((hand, index) => {
            const emoji = hand.handedness === 'Left' ? '👈' : '👉';
            return `
                <div class="hand-item" style="animation-delay: ${index * 0.1}s">
                    <div class="hand-label">
                        <span class="hand-emoji">${emoji}</span>
                        <span>${hand.handedness} Hand</span>
                    </div>
                    <div class="finger-count">${hand.finger_count}</div>
                </div>
            `;
        }).join('');
    }

    /**
     * Update connection status indicator
     */
    updateConnectionStatus(connected) {
        if (connected) {
            this.connectionStatus.classList.add('connected');
            this.connectionStatus.querySelector('.status-label').textContent = 'AI Active';
        } else {
            this.connectionStatus.classList.remove('connected');
            this.connectionStatus.querySelector('.status-label').textContent = 'Disconnected';
        }
    }

    /**
     * Update status overlay text and show it
     */
    updateStatus(text) {
        this.statusText.textContent = text;
        this.showStatus();  // Show the overlay when updating status
    }

    /**
     * Show status overlay
     */
    showStatus() {
        this.statusOverlay.classList.remove('hidden');
    }

    /**
     * Hide status overlay
     */
    hideStatus() {
        this.statusOverlay.classList.add('hidden');
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new HandDetectionApp();
    window.handDetectionApp = app;
    console.log('🎉 AI Hand Detection System ready (Legacy HandPose)');
});
