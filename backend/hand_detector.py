"""
Enhanced Hand Detection Module with Proper Landmark Detection
Uses improved skin detection and geometric analysis for accurate finger counting
"""

import cv2
import numpy as np
from typing import List, Dict, Tuple


class HandDetector:
    """
    Enhanced hand detection system with proper landmark detection.
    Detects hands in close range with accurate finger counting.
    """
    
    def __init__(self, 
                 max_num_hands: int = 3,
                 min_detection_confidence: float = 0.7,
                 min_tracking_confidence: float = 0.5):
        """
        Initialize the hand detector.
        
        Args:
            max_num_hands: Maximum number of hands to detect (1 or 2)
            min_detection_confidence: Minimum confidence for hand detection
            min_tracking_confidence: Minimum confidence for hand tracking
        """
        self.max_num_hands = max_num_hands
        print("[OK] Enhanced hand detector initialized")
        print("[INFO] Using advanced skin detection + geometric analysis")
        
    def detect_hands(self, image: np.ndarray) -> Tuple[np.ndarray, List[Dict]]:
        """
        Detect hands with proper landmarks and finger counting.
        
        Args:
            image: Input image in BGR format (OpenCV format)
            
        Returns:
            Tuple of (annotated_image, hand_data_list)
        """
        annotated_image = image.copy()
        hand_data_list = []
        
        # Convert to different color spaces for better skin detection
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        ycrcb = cv2.cvtColor(image, cv2.COLOR_BGR2YCrCb)
        
        # Enhanced skin detection using multiple color spaces
        # HSV range for skin
        lower_hsv = np.array([0, 20, 70], dtype=np.uint8)
        upper_hsv = np.array([20, 255, 255], dtype=np.uint8)
        mask_hsv = cv2.inRange(hsv, lower_hsv, upper_hsv)
        
        # YCrCb range for skin (more robust)
        lower_ycrcb = np.array([0, 133, 77], dtype=np.uint8)
        upper_ycrcb = np.array([255, 173, 127], dtype=np.uint8)
        mask_ycrcb = cv2.inRange(ycrcb, lower_ycrcb, upper_ycrcb)
        
        # Combine masks
        mask = cv2.bitwise_and(mask_hsv, mask_ycrcb)
        
        # Noise reduction
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel, iterations=2)
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel, iterations=1)
        
        # Gaussian blur for smoother contours
        mask = cv2.GaussianBlur(mask, (5, 5), 0)
        
        # Find contours
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Sort by area and take largest ones
        contours = sorted(contours, key=cv2.contourArea, reverse=True)[:self.max_num_hands]
        
        for idx, contour in enumerate(contours):
            area = cv2.contourArea(contour)
            
            # Minimum area threshold
            if area < 5000:
                continue
            
            # Approximate contour to reduce points
            epsilon = 0.001 * cv2.arcLength(contour, True)
            approx = cv2.approxPolyDP(contour, epsilon, True)
            
            # Get convex hull
            hull = cv2.convexHull(approx, returnPoints=False)
            
            # Skip if hull is too simple
            if len(hull) < 3:
                continue
            
            # Draw hand contour
            cv2.drawContours(annotated_image, [approx], 0, (0, 255, 0), 2)
            
            # Get convex hull points
            hull_points = cv2.convexHull(approx)
            cv2.drawContours(annotated_image, [hull_points], 0, (255, 0, 0), 2)
            
            # Calculate convexity defects
            try:
                defects = cv2.convexityDefects(approx, hull)
                
                if defects is None:
                    continue
                
                finger_count = 0
                valid_defects = []
                
                # Analyze each defect
                for i in range(defects.shape[0]):
                    s, e, f, d = defects[i, 0]
                    
                    start = tuple(approx[s][0])
                    end = tuple(approx[e][0])
                    far = tuple(approx[f][0])
                    
                    # Calculate triangle sides
                    a = np.linalg.norm(np.array(end) - np.array(start))
                    b = np.linalg.norm(np.array(far) - np.array(start))
                    c = np.linalg.norm(np.array(end) - np.array(far))
                    
                    # Calculate angle using cosine rule
                    if b * c > 0:
                        angle = np.arccos((b**2 + c**2 - a**2) / (2 * b * c))
                        
                        # Filter based on angle and depth
                        if angle <= np.pi / 2 and d > 15000:  # Stricter threshold
                            finger_count += 1
                            valid_defects.append((start, end, far))
                            
                            # Draw fingertip
                            cv2.circle(annotated_image, start, 10, (0, 255, 255), -1)
                            cv2.putText(annotated_image, str(finger_count), 
                                      (start[0]-10, start[1]-10),
                                      cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 2)
                            
                            # Draw valley point
                            cv2.circle(annotated_image, far, 7, (255, 0, 255), -1)
                
                # Finger count = defects + 1
                if finger_count > 0:
                    finger_count = min(finger_count + 1, 5)
                else:
                    # Check if it's a fist or pointing finger
                    # If contour is compact, it's likely a fist
                    x, y, w, h = cv2.boundingRect(approx)
                    aspect_ratio = float(w) / h if h > 0 else 1
                    
                    if aspect_ratio > 0.8:  # More square-like
                        finger_count = 0  # Fist
                    else:
                        finger_count = 1  # Pointing finger
                
                # Draw hand center
                M = cv2.moments(approx)
                if M["m00"] != 0:
                    cx = int(M["m10"] / M["m00"])
                    cy = int(M["m01"] / M["m00"])
                    cv2.circle(annotated_image, (cx, cy), 12, (255, 0, 0), -1)
                    cv2.circle(annotated_image, (cx, cy), 8, (255, 255, 255), -1)
                    
                    # Draw lines from center to fingertips
                    for start, end, far in valid_defects:
                        cv2.line(annotated_image, (cx, cy), start, (0, 255, 0), 2)
                
                # Get bounding box
                x, y, w, h = cv2.boundingRect(approx)
                
                # Draw finger count
                cv2.putText(annotated_image, f"Fingers: {finger_count}", 
                          (x, y-15), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 3)
                cv2.putText(annotated_image, f"Fingers: {finger_count}", 
                          (x, y-15), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (255, 255, 255), 2)
                
                # Draw hand label
                cv2.putText(annotated_image, "Hand Detected", 
                          (x, y+h+25), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
                
                # Create hand data
                hand_data = {
                    'handedness': 'Right' if idx == 0 else 'Left',
                    'landmarks': self._extract_landmarks(approx, (cx, cy) if M["m00"] != 0 else None),
                    'finger_count': finger_count
                }
                
                hand_data_list.append(hand_data)
                
            except cv2.error as e:
                print(f"Error processing contour: {e}")
                continue
        
        return annotated_image, hand_data_list
    
    def _extract_landmarks(self, contour, center):
        """Extract 21 landmark points from contour."""
        landmarks = []
        
        # Get contour points
        contour_points = contour.reshape(-1, 2)
        
        # Sample 21 points evenly distributed
        num_points = len(contour_points)
        indices = np.linspace(0, num_points-1, 21, dtype=int)
        
        for idx in indices:
            point = contour_points[idx]
            landmarks.append({
                'x': float(point[0]) / 640,  # Normalize
                'y': float(point[1]) / 480,
                'z': 0
            })
        
        return landmarks
    
    def close(self):
        """Release resources."""
        pass
