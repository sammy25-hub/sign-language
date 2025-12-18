
// Landmark indices from MediaPipe Hands
const WRIST = 0;
const THUMB_CMC = 1;
const THUMB_MCP = 2;
const THUMB_IP = 3;
const THUMB_TIP = 4;
const INDEX_FINGER_MCP = 5;
const INDEX_FINGER_PIP = 6;
const INDEX_FINGER_DIP = 7;
const INDEX_FINGER_TIP = 8;
const MIDDLE_FINGER_MCP = 9;
const MIDDLE_FINGER_PIP = 10;
const MIDDLE_FINGER_DIP = 11;
const MIDDLE_FINGER_TIP = 12;
const RING_FINGER_MCP = 13;
const RING_FINGER_PIP = 14;
const RING_FINGER_DIP = 15;
const RING_FINGER_TIP = 16;
const PINKY_MCP = 17;
const PINKY_PIP = 18;
const PINKY_DIP = 19;
const PINKY_TIP = 20;

type Landmark = { x: number; y: number; z: number };

export const recognizeGesture = (landmarks: Landmark[]): string | null => {
  if (!landmarks || landmarks.length === 0) {
    return null;
  }

  // Helper functions to determine finger states
  // A finger is considered extended UPWARDS if its tip is vertically higher than its base knuckle (MCP).
  const isFingerUp = (tip: number, mcp: number) => {
    return landmarks[tip].y < landmarks[mcp].y;
  };

  // A finger is considered pointing FORWARD if its tip is significantly closer to the camera than its base.
  const isPointingForward = (tip: number, mcp: number) => {
    // A larger z value means further from the camera.
    return landmarks[tip].z < landmarks[mcp].z - 0.06; // Threshold for pointing
  };

  // Thumb state checks
  const isThumbUp = () => landmarks[THUMB_TIP].y < landmarks[THUMB_IP].y;
  const isThumbDown = () => landmarks[THUMB_TIP].y > landmarks[THUMB_IP].y;
  const isThumbOut = () => {
    // This simple check works best for a hand oriented vertically.
    // Assumes right hand: thumb tip is to the left of the IP joint.
    return landmarks[THUMB_TIP].x < landmarks[THUMB_IP].x;
  };

  // Check the extended state of the four main fingers
  const indexFingerUp = isFingerUp(INDEX_FINGER_TIP, INDEX_FINGER_MCP);
  const middleFingerUp = isFingerUp(MIDDLE_FINGER_TIP, MIDDLE_FINGER_MCP);
  const ringFingerUp = isFingerUp(RING_FINGER_TIP, RING_FINGER_MCP);
  const pinkyFingerUp = isFingerUp(PINKY_TIP, PINKY_MCP);
  const allFingersUp = indexFingerUp && middleFingerUp && ringFingerUp && pinkyFingerUp;

  const indexFingerPointing = isPointingForward(INDEX_FINGER_TIP, INDEX_FINGER_MCP);

  // --- Gesture Logic (order matters for specificity) ---

  // Gesture: "Stop"
  // All fingers are up, and the palm is facing the camera.
  const palmFacingCamera = landmarks[WRIST].z > landmarks[MIDDLE_FINGER_MCP].z;
  if (isThumbUp() && allFingersUp && palmFacingCamera) {
    // Check if fingers are relatively close together for a classic 'stop' sign
    const indexMiddleDistX = Math.abs(landmarks[INDEX_FINGER_TIP].x - landmarks[MIDDLE_FINGER_TIP].x);
    if (indexMiddleDistX < 0.1) { // Threshold for fingers being together
      return 'Stop';
    }
  }

  // Gesture: "Wave" (previously "Hello")
  // All five fingers are extended (thumb up + all others up).
  if (isThumbUp() && allFingersUp) {
    return 'Wave';
  }

  // Gesture: "Pointing"
  // Index finger is pointing forward, and other fingers are down.
  if (indexFingerPointing && !middleFingerUp && !ringFingerUp && !pinkyFingerUp && !isThumbUp()) {
    return 'Pointing';
  }

  // Gesture: "I Love You"
  // Thumb is out, index and pinky fingers are up, middle and ring are not.
  if (isThumbOut() && indexFingerUp && !middleFingerUp && !ringFingerUp && pinkyFingerUp) {
    return 'I Love You';
  }

  // Gesture: "Yes" (Thumbs Up)
  // Thumb is up, and all other four fingers are not up.
  if (isThumbUp() && !indexFingerUp && !middleFingerUp && !ringFingerUp && !pinkyFingerUp) {
    return 'Yes';
  }
  
  // Gesture: "No" (Thumbs Down)
  // Thumb is down, and all other four fingers are not up.
  if (isThumbDown() && !indexFingerUp && !middleFingerUp && !ringFingerUp && !pinkyFingerUp) {
    return 'No';
  }

  // Gesture: "One" (Index Finger Up)
  // Index finger is up, all others are down/curled (including thumb).
  if (!isThumbUp() && indexFingerUp && !middleFingerUp && !ringFingerUp && !pinkyFingerUp) {
      return 'One';
  }
  
  // Gesture: "Victory"
  // Index and Middle fingers are up. Others down.
  if (!isThumbUp() && indexFingerUp && middleFingerUp && !ringFingerUp && !pinkyFingerUp) {
    return 'Victory';
  }
  
  return null;
};
