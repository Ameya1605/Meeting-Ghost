const KEEPALIVE_INTERVAL = 25000;

if (chrome.alarms) {
  chrome.alarms.create("keepAlive", { periodInMinutes: KEEPALIVE_INTERVAL / 60000 });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "keepAlive") {
      console.debug("Keepalive ping.");
    }
  });
}

let currentSessionId = null;
let isInitializing = true;

// Restore state from session storage on startup
const restoreState = async () => {
  const result = await chrome.storage.session.get(['session_id']);
  if (result.session_id) {
    currentSessionId = result.session_id;
    console.debug("Restored session state:", currentSessionId);
  }
  isInitializing = false;
};

restoreState();

let stopResolver = null;

// Handle messages from popup / content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "START_RECORDING") {
    (async () => {
      while (isInitializing) await new Promise(r => setTimeout(r, 50));
      const res = await startRecording(sender.tab?.id);
      sendResponse(res);
    })();
    return true; // async response
  }
  if (message.action === "STOP_RECORDING") {
    (async () => {
      while (isInitializing) await new Promise(r => setTimeout(r, 50));
      const res = await stopRecording();
      sendResponse(res);
    })();
    return true;
  }
  if (message.action === "OFFSCREEN_CAPTURE_STOPPED") {
    if (stopResolver) {
      stopResolver();
      stopResolver = null;
    }
  }
});

async function startRecording(tabId) {
  if (currentSessionId) {
    return { success: false, error: "Already recording" };
  }
  
  currentSessionId = crypto.randomUUID();
  await chrome.storage.session.set({ session_id: currentSessionId });

  // Get stream ID for the active tab to pass to offscreen
  return new Promise((resolve) => {
    chrome.tabCapture.getMediaStreamId({ targetTabId: tabId }, async (streamId) => {
      if (!streamId) {
        resolve({ success: false, error: "Failed to get stream ID" });
        return;
      }
      
      try {
        await ensureOffscreenDocument();
        chrome.runtime.sendMessage({
          action: "OFFSCREEN_START_CAPTURE",
          streamId: streamId,
          sessionId: currentSessionId
        });
        resolve({ success: true, sessionId: currentSessionId });
      } catch (err) {
        console.error(err);
        resolve({ success: false, error: err.message });
      }
    });
  });
}

async function stopRecording() {
  if (!currentSessionId) return { success: false, error: "Not recording" };
  
  const p = new Promise(resolve => {
    stopResolver = resolve;
    // Short timeout since offscreen now waits only ~500ms before confirming
    setTimeout(() => {
      if (stopResolver) {
        console.warn("Stop capture confirmation timed out");
        resolve();
      }
    }, 3000);
  });

  chrome.runtime.sendMessage({ action: "OFFSCREEN_STOP_CAPTURE" });
  await p;

  currentSessionId = null;
  await chrome.storage.session.remove("session_id");
  return { success: true };
}

async function ensureOffscreenDocument() {
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
  });
  if (existingContexts.length > 0) {
    return;
  }
  await chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: [chrome.offscreen.Reason.USER_MEDIA],
    justification: "To process audio from the tab for real-time transcription.",
  });
}
