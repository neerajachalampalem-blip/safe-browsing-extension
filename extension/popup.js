// Popup script for Safe Browsing Extension

document.addEventListener("DOMContentLoaded", initPopup);

let scanBtn, scanTabBtn, urlInput, resultArea, loadingState, historyList;

function initPopup() {
  scanBtn = document.getElementById("scan-btn");
  scanTabBtn = document.getElementById("scan-tab-btn");
  urlInput = document.getElementById("url-input");
  resultArea = document.getElementById("result-area");
  loadingState = document.getElementById("loading");
  historyList = document.getElementById("history-list");

  if (!scanBtn || !scanTabBtn || !urlInput || !resultArea || !loadingState) {
    console.error("Required DOM elements not found");
    return;
  }

  scanBtn.addEventListener("click", () => scanUrlFromInput());
  scanTabBtn.addEventListener("click", scanCurrentTab);
  urlInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") { scanUrlFromInput(); }
  });

  const clearBtn = document.getElementById("clear-history-btn");
  if (clearBtn) { clearBtn.addEventListener("click", clearHistory); }

  loadHistoryFromStorage();
}

async function scanUrlFromInput() {
  const url = urlInput.value.trim();

  if (!url) {
    showResult("Please enter a URL to scan", "error", "");
    return;
  }

  let scanUrl = url;
  if (!scanUrl.startsWith("http://") && !scanUrl.startsWith("https://")) {
    scanUrl = "https://" + url;
  }

  showLoading(true);
  scanBtn.disabled = true;

  try {
    const response = await fetch("http://localhost:5000/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: scanUrl })
    });

    const data = await response.json();

    if (data.status === "THREAT DETECTED") {
      showResult("THREAT DETECTED", "threat", data.message || "Unsafe website", data.threats, scanUrl);
      addToHistory(scanUrl, "THREAT", data.message, data.threats);
    } else if (data.status === "SAFE") {
      showResult("SAFE", "safe", data.message || "No threats detected", null, scanUrl);
      addToHistory(scanUrl, "SAFE", data.message, null);
    } else {
      showResult("SCAN ERROR", "error", data.error || data.message || "Unknown error", null, scanUrl);
      addToHistory(scanUrl, "SCAN_ERROR", data.error || data.message, null);
    }
  } catch (error) {
    showResult("Backend Unavailable", "error", "Could not connect to scanning service", null, scanUrl);
    console.error("Error communicating with Safe Browsing backend:", error);
    addToHistory(scanUrl, "SCAN_ERROR", "Backend unavailable", null);
  } finally {
    showLoading(false);
    scanBtn.disabled = false;
  }
}

async function scanCurrentTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) {
      showResult("Could not get tab URL", "error", "");
      return;
    }

    showLoading(true);
    scanBtn.disabled = true;

    try {
      const response = await fetch("http://localhost:5000/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: tab.url })
      });

      const data = await response.json();

      if (data.status === "THREAT DETECTED") {
        showResult("THREAT DETECTED", "threat", data.message || "Unsafe website", data.threats, tab.url);
        addToHistory(tab.url, "THREAT", data.message, data.threats);
      } else if (data.status === "SAFE") {
        showResult("SAFE", "safe", data.message || "No threats detected", null, tab.url);
        addToHistory(tab.url, "SAFE", data.message, null);
      } else {
        showResult("SCAN ERROR", "error", data.error || data.message || "Unknown error", null, tab.url);
        addToHistory(tab.url, "SCAN_ERROR", data.error || data.message, null);
      }
    } catch (error) {
      showResult("Backend Unavailable", "error", "Could not connect to scanning service", null, tab.url);
      console.error("Error communicating with Safe Browsing backend:", error);
      addToHistory(tab.url, "SCAN_ERROR", "Backend unavailable", null);
    } finally {
      showLoading(false);
      scanBtn.disabled = false;
    }
  } catch (error) {
    showResult("Tab Error", "error", "Could not access current tab", null, "");
  }
}

function showResult(status, type, message, threats, url) {
  resultArea.className = "result-area " + type;

  const icon = resultArea.querySelector(".result-icon");
  if (!icon) {
    const iconSvg = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "<svg class='result-icon' viewBox='0 0 24 24'><path d='M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2Zm-2 5.5 5 4.55V10h2v4.06l-3.08 2.81L14 18l4-3.85V15.5l-5-4.55V7.06l5-4.55Z' fill='white'/></svg>"
    );
    resultArea.insertBefore(iconSvg, resultArea.firstChild);
  }

  const title = resultArea.querySelector(".result-title");
  if (title) { title.textContent = getStatusText(status); }

  const detail = resultArea.querySelector(".result-detail");
  if (detail) { detail.innerHTML = getDetailMessage(type, message, threats); }

  const urlDisplay = resultArea.querySelector(".url-display");
  if (urlDisplay && url) {
    urlDisplay.textContent = url;
    urlDisplay.style.display = "block";
  } else if (urlDisplay) {
    urlDisplay.style.display = "none";
  }
}

function getStatusText(status) {
  switch (status.toUpperCase()) {
    case "THREAT":
      return "THREAT DETECTED";
    case "SAFE":
      return "✅ SAFE";
    case "ERROR":
    default:
      return "⚠ SCAN ERROR";
  }
}

function getDetailMessage(type, message, threats) {
  switch (type) {
    case "threat":
      if (threats && threats.length > 0) {
        return "Threat Categories: " + threats.join(", ");
      }
      return message || "Unsafe website detected";
    case "safe":
      return message || "No threats detected. The URL appears safe.";
    case "error":
      return message || "Scan could not be completed. Please try again.";
    default:
      return message || "Unknown result";
  }
}

function showLoading(show) {
  if (loadingState) { loadingState.style.display = show ? "flex" : "none"; }
  if (scanBtn) {
    if (show) { scanBtn.classList.add("loading"); } else { scanBtn.classList.remove("loading"); }
  }
}

function addToHistory(url, status, message, threats) {
  if (!historyList) return;

  const item = document.createElement("li");
  item.className = "history-item";

  const content = document.createElement("div");
  content.className = "history-content";

  const icon = document.createElement("span");
  icon.className = "history-icon";

  if (status === "SAFE") {
    icon.textContent = "✅";
    icon.style.color = "var(--green-safe)";
  } else if (status === "THREAT") {
    icon.textContent = "⚠";
    icon.style.color = "var(--red-danger)";
  } else if (status === "SCAN_ERROR") {
    icon.textContent = "⚠";
    icon.style.color = "var(--yellow-warning)";
  } else {
    icon.textContent = "❓";
    icon.style.color = "var(--text-secondary)";
  }

  const urlEl = document.createElement("span");
  urlEl.className = "history-url";
  urlEl.textContent = url;

  const statusEl = document.createElement("span");
  statusEl.className = "history-status";
  statusEl.textContent = status;

  const messageEl = document.createElement("span");
  messageEl.className = "history-message";
  messageEl.textContent = message;

  content.appendChild(icon);
  content.appendChild(urlEl);
  content.appendChild(statusEl);
  content.appendChild(messageEl);

  item.appendChild(content);
  historyList.prepend(item);

  if (historyList.children.length > 50) {
    historyList.removeChild(historyList.lastChild);
  }

  saveHistoryToStorage();
}

function clearHistory() {
  if (historyList) {
    historyList.innerHTML = "";
    localStorage.removeItem("safeBrowsingHistory");
  }
}

function loadHistoryFromStorage() {
  if (!historyList) return;

  const savedHistory = localStorage.getItem("safeBrowsingHistory");
  if (savedHistory) {
    try {
      const history = JSON.parse(savedHistory);
      history.forEach(item => {
        addToHistory(item.url, item.status, item.message, item.threats);
      });
    } catch (e) {
      console.error("Error loading history:", e);
    }
  }
}

function saveHistoryToStorage() {
  if (!historyList) return;

  const items = [];
  for (const item of historyList.children) {
    const urlEl = item.querySelector(".history-url");
    const statusEl = item.querySelector(".history-status");
    const messageEl = item.querySelector(".history-message");

    if (urlEl && statusEl) {
      items.push({
        url: urlEl.textContent,
        status: statusEl.textContent,
        message: messageEl ? messageEl.textContent : "",
        threats: null
      });
    }
  }

  try {
    localStorage.setItem("safeBrowsingHistory", JSON.stringify(items));
  } catch (e) {
    console.error("Error saving history:", e);
  }
}