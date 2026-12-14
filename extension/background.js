// Background script for Safe Browsing Extension
// Communicates with the Flask backend for secure Google Safe Browsing API access

chrome.webNavigation.onCompleted.addListener(async (details) => {
  if (!details.url) { return; }

  try {
    const response = await fetch("http://localhost:5000/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: details.url })
    });

    const data = await response.json();

    if (data.status === "THREAT DETECTED") {
      chrome.tabs.update(details.tabId, {
        url: chrome.runtime.getURL("blocked.html")
      });
    } else if (data.status === "SAFE") {
      // Allow page to load normally
    } else if (data.status === "SCAN ERROR") {
      console.error("Safe Browsing scan error:", data.error || data.message);
    }

  } catch (error) {
    // Critical: Do NOT display website as safe when backend is unavailable
    console.error("Error communicating with Safe Browsing backend:", error);
  }
});