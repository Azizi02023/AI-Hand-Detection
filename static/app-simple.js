/**
 * Simple Hand Detection with MediaPipe Hands
 * Faster loading, periodic detection every 10 seconds
 */

class HandDetectionApp {
    constructor() {
        this.canvas = document.getElementById('videoCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.video = document.createElement('video');

        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.status = document.getElementById('status');

        this.totalFingersEl = document.getElementById('totalFingers');
        this.handCountEl = document.getElementById('handCount');
        this.detectionCountEl = document.getElementById('detectionCount');
        this.historyEl = document.getElementById('history');

        this.isRunning = false;
        this.isPaused = false;
        this.detectionHistory = [];
        this.detectionCount = 0;
        this.detectionInterval = null;

        this.hands = null;
        this.camera = null;

        this.init();
    }

    async init() {
        try {
            // Initialize MediaPipe Hands
            this.hands = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });

            this.hands.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.7,
                minTrackingConfidence: 0.5
            });

            this.hands.onResults((results) => this.onResults(results));

            this.status.innerHTML = '<p style="color: green;">✅ Ready! Click Start to begin</p>';
            this.startBtn.disabled = false;

            this.startBtn.onclick = () => this.start();
            this.pauseBtn.onclick = () => this.togglePause();
            this.clearBtn.onclick = () => this.clearHistory();

            console.log('✅ MediaPipe Hands initialized');
        } catch (error) {
            console.error('Error initializing:', error);
            this.status.innerHTML = `<p style="color: red;">❌ Error: ${error.message}</p>`;
        }
    }

    async start() {
        try {
            this.status.innerHTML = '<p>📹 Starting camera...</p>';

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 }
            });

            this.video.srcObject = stream;
            this.video.play();

            this.canvas.width = 640;
            this.canvas.height = 480;

            this.camera = new Camera(this.video, {
                onFrame: async () => {
                    await this.hands.send({ image: this.video });
                },
                width: 640,
                height: 480
            });

            await this.camera.start();

            this.isRunning = true;
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.clearBtn.disabled = false;
            this.status.style.display = 'none';

            // Start periodic detection (every 10 seconds)
            this.startPeriodicDetection();

            console.log('✅ Camera started');
        } catch (error) {
            console.error('Error starting camera:', error);
            this.status.innerHTML = `<p style="color: red;">❌ Camera error: ${error.message}</p>`;
        }
    }

    startPeriodicDetection() {
        // Detect immediately
        this.detectAndStore();

        // Then detect every 10 seconds
        this.detectionInterval = setInterval(() => {
            if (!this.isPaused) {
                this.detectAndStore();
            }
        }, 10000); // 10 seconds
    }

    detectAndStore() {
        if (this.currentResults && this.currentResults.multiHandLandmarks) {
            const hands = this.currentResults.multiHandLandmarks;
            const handedness = this.currentResults.multiHandedness;

            if (hands.length > 0) {
                let totalFingers = 0;
                const handData = [];

                hands.forEach((landmarks, index) => {
                    const fingers = this.countFingers(landmarks, handedness[index]);
                    totalFingers += fingers;

                    // Fix: Invert MediaPipe's mirrored label
                    const actualHand = handedness[index].label === 'Right' ? 'Left' : 'Right';

                    handData.push({
                        hand: actualHand,
                        fingers: fingers
                    });
                });

                this.addToHistory({
                    time: new Date(),
                    totalFingers: totalFingers,
                    hands: handData
                });
            }
        }
    }

    onResults(results) {
        this.currentResults = results;

        // Draw video
        this.ctx.save();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.drawImage(results.image, 0, 0, this.canvas.width, this.canvas.height);

        if (results.multiHandLandmarks && results.multiHandedness) {
            let totalFingers = 0;

            results.multiHandLandmarks.forEach((landmarks, index) => {
                // Draw hand skeleton
                this.drawConnectors(landmarks, HAND_CONNECTIONS, '#00FF00', 2);

                // Draw landmarks
                this.drawLandmarks(landmarks, '#FF00FF', '#00FFFF');

                // Count fingers
                const fingers = this.countFingers(landmarks, results.multiHandedness[index]);
                totalFingers += fingers;

                // Draw finger count
                const wrist = landmarks[0];
                this.ctx.fillStyle = '#00FF00';
                this.ctx.strokeStyle = '#000000';
                this.ctx.lineWidth = 3;
                this.ctx.font = 'bold 30px Arial';
                const x = wrist.x * this.canvas.width;
                const y = wrist.y * this.canvas.height;
                this.ctx.strokeText(`${fingers} fingers`, x - 60, y - 30);
                this.ctx.fillText(`${fingers} fingers`, x - 60, y - 30);

                // Draw handedness (fixed: invert MediaPipe's mirrored label)
                const actualHand = results.multiHandedness[index].label === 'Right' ? 'Left' : 'Right';
                this.ctx.fillStyle = '#FFFFFF';
                this.ctx.font = 'bold 20px Arial';
                this.ctx.fillText(actualHand, x - 30, y - 10);
            });

            // Update UI
            this.totalFingersEl.textContent = totalFingers;
            this.handCountEl.textContent = results.multiHandLandmarks.length;
        } else {
            this.totalFingersEl.textContent = '0';
            this.handCountEl.textContent = '0';
        }

        this.ctx.restore();
    }

    countFingers(landmarks, handedness) {
        let count = 0;

        // Fix: MediaPipe returns mirrored labels (camera view)
        const actualHand = handedness.label === 'Right' ? 'Left' : 'Right';
        const isRightHand = actualHand === 'Right';

        // IMPROVED THUMB DETECTION
        // Thumb has different structure (2 visible joints vs 3 for others)
        const thumbTip = landmarks[4];      // Tip
        const thumbIP = landmarks[3];       // IP joint
        const thumbMCP = landmarks[2];      // MCP joint
        const thumbCMC = landmarks[1];      // CMC joint (base)
        const wrist = landmarks[0];         // Wrist
        const indexMCP = landmarks[5];      // Index finger base for reference

        // Method 1: Check horizontal distance from wrist (STRICTER)
        const thumbWristDist = Math.abs(thumbTip.x - wrist.x);
        const thumbBaseWristDist = Math.abs(thumbCMC.x - wrist.x);
        const thumbExtended = thumbWristDist > thumbBaseWristDist * 1.5; // Increased from 1.3

        // Method 2: Check if thumb tip is away from palm (STRICTER)
        const thumbIndexDist = Math.sqrt(
            Math.pow(thumbTip.x - indexMCP.x, 2) +
            Math.pow(thumbTip.y - indexMCP.y, 2)
        );
        const thumbBaseDist = Math.sqrt(
            Math.pow(thumbCMC.x - indexMCP.x, 2) +
            Math.pow(thumbCMC.y - indexMCP.y, 2)
        );
        const thumbAwayFromPalm = thumbIndexDist > thumbBaseDist * 1.0; // Increased from 0.8

        // Method 3: Direction-based check (STRICTER)
        let thumbDirectionCheck = false;
        if (isRightHand) {
            // Right hand: thumb should be significantly to the right
            thumbDirectionCheck = thumbTip.x > thumbMCP.x + 0.05; // Added threshold
        } else {
            // Left hand: thumb should be significantly to the left
            thumbDirectionCheck = thumbTip.x < thumbMCP.x - 0.05; // Added threshold
        }

        // Method 4: Height check (STRICTER)
        const thumbTipAboveBase = thumbTip.y < thumbCMC.y - 0.03; // Added threshold

        // Method 5: Check thumb is not curled (NEW)
        const thumbNotCurled = Math.abs(thumbTip.x - thumbIP.x) > 0.03;

        // STRICTER: Count thumb only if at least 3 of 5 methods agree (60%)
        const thumbMethods = [
            thumbExtended,
            thumbAwayFromPalm,
            thumbDirectionCheck,
            thumbTipAboveBase,
            thumbNotCurled
        ];
        const thumbScore = thumbMethods.filter(m => m).length;

        if (thumbScore >= 3) {  // Changed from >= 2 to >= 3
            count++;
        }

        // OTHER FINGERS (Index, Middle, Ring, Pinky)
        // These have 3 joints each and are easier to detect
        const fingerTips = [8, 12, 16, 20];
        const fingerPIPs = [6, 10, 14, 18];
        const fingerMCPs = [5, 9, 13, 17];

        fingerTips.forEach((tipIdx, i) => {
            const tip = landmarks[tipIdx];
            const pip = landmarks[fingerPIPs[i]];
            const mcp = landmarks[fingerMCPs[i]];

            // Finger is extended if:
            // 1. Tip is above PIP (with small tolerance)
            // 2. Tip is above MCP
            // This handles slightly bent fingers
            const tipAbovePIP = tip.y < pip.y - 0.01;
            const tipAboveMCP = tip.y < mcp.y;

            if (tipAbovePIP && tipAboveMCP) {
                count++;
            }
        });

        return count;
    }

    drawConnectors(landmarks, connections, color, lineWidth) {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;

        connections.forEach(([start, end]) => {
            const startPoint = landmarks[start];
            const endPoint = landmarks[end];

            this.ctx.beginPath();
            this.ctx.moveTo(startPoint.x * this.canvas.width, startPoint.y * this.canvas.height);
            this.ctx.lineTo(endPoint.x * this.canvas.width, endPoint.y * this.canvas.height);
            this.ctx.stroke();
        });
    }

    drawLandmarks(landmarks, jointColor, tipColor) {
        const fingerTips = [4, 8, 12, 16, 20];

        landmarks.forEach((landmark, index) => {
            const x = landmark.x * this.canvas.width;
            const y = landmark.y * this.canvas.height;

            this.ctx.beginPath();
            this.ctx.arc(x, y, fingerTips.includes(index) ? 8 : 5, 0, 2 * Math.PI);
            this.ctx.fillStyle = fingerTips.includes(index) ? tipColor : jointColor;
            this.ctx.fill();
            this.ctx.strokeStyle = '#FFFFFF';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        });
    }

    addToHistory(data) {
        this.detectionCount++;
        this.detectionCountEl.textContent = this.detectionCount;

        this.detectionHistory.unshift(data);
        if (this.detectionHistory.length > 50) {
            this.detectionHistory.pop();
        }

        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        if (this.detectionHistory.length === 0) {
            this.historyEl.innerHTML = '<p style="text-align: center; color: #999;">No detections yet</p>';
            return;
        }

        this.historyEl.innerHTML = this.detectionHistory.map(item => {
            const timeStr = item.time.toLocaleTimeString();
            const handsStr = item.hands.map(h => `${h.hand}: ${h.fingers}`).join(', ');

            return `
                <div class="history-item">
                    <div>
                        <div class="history-time">${timeStr}</div>
                        <div>${handsStr}</div>
                    </div>
                    <div class="history-count">${item.totalFingers}</div>
                </div>
            `;
        }).join('');
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        this.pauseBtn.textContent = this.isPaused ? 'Resume' : 'Pause';
    }

    clearHistory() {
        this.detectionHistory = [];
        this.detectionCount = 0;
        this.detectionCountEl.textContent = '0';
        this.updateHistoryDisplay();
    }
}

// Hand connections for drawing skeleton
const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [0, 9], [9, 10], [10, 11], [11, 12],
    [0, 13], [13, 14], [14, 15], [15, 16],
    [0, 17], [17, 18], [18, 19], [19, 20],
    [5, 9], [9, 13], [13, 17]
];

// Initialize app
const app = new HandDetectionApp();
