let mediaStream = null;
let audioContext = null;
let workletNode = null;
let websocket = null;
let sessionId = null;
let reconnectAttempts = 0;
const MAX_RECONNECTS = 5;

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.action === "OFFSCREEN_START_CAPTURE") {
    sessionId = message.sessionId;
    startCapture(message.streamId);
  } else if (message.action === "OFFSCREEN_STOP_CAPTURE") {
    stopCapture();
  }
});

async function startCapture(streamId) {
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        mandatory: {
          chromeMediaSource: 'tab',
          chromeMediaSourceId: streamId
        }
      }
    });

    audioContext = new AudioContext({ sampleRate: 16000 });
    
    // Load the worklet module
    await audioContext.audioWorklet.addModule('processor.js');
    
    const source = audioContext.createMediaStreamSource(mediaStream);
    workletNode = new AudioWorkletNode(audioContext, 'pcm16-processor');
    
    connectWebSocket();

    workletNode.port.onmessage = (event) => {
      if (websocket && websocket.readyState === WebSocket.OPEN) {
        websocket.send(event.data);
      }
    };

    source.connect(workletNode);
    workletNode.connect(audioContext.destination);

  } catch (error) {
    console.error("Failed to start capture:", error);
  }
}

function connectWebSocket() {
  if (reconnectAttempts >= MAX_RECONNECTS) {
    console.error("Max WebSocket reconnects reached");
    return;
  }

  websocket = new WebSocket(`ws://localhost:8000/ws/audio/${sessionId}`);
  
  websocket.onopen = () => {
    reconnectAttempts = 0;
    websocket.send(JSON.stringify({ type: 'session_start', metadata: { timestamp: Date.now() } }));
  };

  websocket.onclose = (event) => {
    if (mediaStream) {
      const backoffInterval = Math.min(8000, 1000 * Math.pow(2, reconnectAttempts));
      reconnectAttempts++;
      setTimeout(connectWebSocket, backoffInterval);
    }
  };

  websocket.onerror = (error) => {
    console.error("WebSocket error:", error);
  };
}

async function stopCapture() {
  // 1. Stop audio pipeline first to prevent further sends
  if (workletNode) {
    workletNode.disconnect();
    workletNode.port.onmessage = null;
  }
  
  const streamToStop = mediaStream;
  mediaStream = null; // Prevent reconnect attempts
  
  if (streamToStop) {
    streamToStop.getTracks().forEach(track => track.stop());
  }

  // 2. Send session_end and wait for it to flush before closing
  if (websocket && websocket.readyState === WebSocket.OPEN) {
    websocket.send(JSON.stringify({ type: 'session_end', metadata: { timestamp: Date.now() } }));
    // Give the server time to process the session_end message
    await new Promise(resolve => setTimeout(resolve, 500));
    websocket.close();
  }
  
  // 3. Clean up audio context after WebSocket is done
  if (audioContext) {
    try { await audioContext.close(); } catch(e) { /* already closed */ }
  }
  
  audioContext = null;
  workletNode = null;
  websocket = null;
  sessionId = null;
  reconnectAttempts = 0;

  chrome.runtime.sendMessage({ action: "OFFSCREEN_CAPTURE_STOPPED" });
  console.debug("Offscreen capture stopped and confirmed");
}
