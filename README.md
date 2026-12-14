<<<<<<< HEAD
# Safe Browsing Chrome Extension

A professional Chrome Extension that uses the Google Safe Browsing API v4 to identify potentially dangerous websites. Integrates with a secure Flask backend to keep your API key hidden from the extension.

---

## Features

- **Real-time threat detection** using Google Safe Browsing API v4
- **Manual URL scanning** - enter any URL to check its safety
- **Scan current browser tab** - check the active tab instantly
- **URL validation** - rejects invalid URL formats before scanning
- **Threat category identification** - shows MALWARE, SOCIAL_ENGINEERING, UNWANTED_SOFTWARE threats
- **Scan history** - persists last 50 scan results using localStorage
- **Clear history** - remove all previous scan results
- **Loading animation** - spinner while scanning is in progress
- **Three result states**: SAFE (green), THREAT DETECTED (red), SCAN ERROR (yellow)
- **Secure API key handling** - API key stored in environment variables, never exposed to frontend
- **Professional cybersecurity UI** - dark navy and blue theme with shield icon
- **Chrome Manifest V3** compliant

---

## Project Structure

```
Safe-Browsing-Extension/
│
├── extension/              <-- Load THIS folder in Chrome
│   ├── manifest.json       # Extension configuration (Manifest V3)
│   ├── background.js       # Background service worker
│   ├── popup.html          # Extension popup UI
│   ├── popup.css           # Popup styling
│   ├── popup.js            # Popup script
│   └── icons/
│       ├── icon16.png      # Extension icon (16x16)
│       ├── icon32.png      # Extension icon (32x32)
│       ├── icon48.png      # Extension icon (48x48)
│       └── icon128.png     # Extension icon (128x128)
│
├── backend/                # Flask backend server
│   ├── backend.py          # Backend with secure API key handling
│   └── requirements.txt    # Python dependencies
│
├── .env.example            # API key configuration template
├── .gitignore              # Excludes sensitive files
├── generate_icons.py       # Script to regenerate PNG icons
├── INTERVIEW_PREP.md       # Interview Q&A
└── README.md               # This file
```

---

## Getting a Google Safe Browsing API Key

1. Go to [Google Safe Browsing](https://safebrowsing.google.com/get-started)
2. Sign in with your Google account
3. Register your application
4. Copy the generated API key

> **Important**: Never commit your API key to GitHub. Store it in an environment variable using `.env`.

---

## Configuration

### Backend Setup

1. **Install Python dependencies**:

   ```cmd
   cd "D:\Desktop\Safe-Browsing-Extension\backend"
   pip install -r requirements.txt
   ```

2. **Configure API key**:

   Copy `.env.example` to `.env` and add your key:

   ```
   GOOGLE_SAFE_BROWSING_API_KEY=your_actual_api_key_here
   ```

   **Windows PowerShell:**
   ```powershell
   $env:GOOGLE_SAFE_BROWSING_API_KEY="YOUR_API_KEY"
   ```

   **Windows Command Prompt:**
   ```cmd
   set GOOGLE_SAFE_BROWSING_API_KEY=YOUR_API_KEY
   ```

3. **Run the backend**:

   ```cmd
   python backend.py
   ```

   Flask server starts on `http://localhost:5000`.

4. **Verify the backend is running**:
   Open: `http://localhost:5000/api/health`

---

## Installation Instructions

### Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer Mode** (toggle switch in top-right corner)
3. Click **Load unpacked**
4. Select exactly this folder:
   
   ```
   D:\Desktop\Safe-Browsing-Extension\extension\
   ```
5. The extension appears in your extensions list
6. Click **Details** → **Pin to Toolbar** → ON

### Generate Icons (if needed)

If icon PNG files are missing, run:

```cmd
cd "D:\Desktop\Safe-Browsing-Extension"
python generate_icons.py
```

This generates all four required icon sizes (16x16, 32x32, 48x48, 128x128) with a professional shield design.

---

## Usage

1. **Ensure the Flask backend is running**: `python backend.py`
2. **Open the extension**: Click the Safe Browsing icon in Chrome toolbar
3. **Scan a URL**: Enter any URL and click "Scan URL"
4. **Scan current tab**: Click "Scan Current Tab"
5. **View results**: SAFE (green), THREAT DETECTED (red), SCAN ERROR (yellow)
6. **View history**: Previous scans appear below the scan area

---

## Testing Instructions

### Test 1: Known Safe URL
- Enter: `https://www.google.com`
- Expected: "✅ SAFE - No threats detected"

### Test 2: Known Phishing Test URL (Official Google Test Source)
- Enter: `https://testsafebrowsing.appspot.com/s/phishing.html`
- Expected: "⚠ THREAT DETECTED - SOCIAL_ENGINEERING"

### Test 3: Invalid URL
- Enter: `not-a-valid-url`
- Expected: "⚠ SCAN ERROR"

### Test 4: Backend Unavailable
1. Stop Flask backend (`Ctrl+C`)
2. Click "Scan URL" with any URL
3. Expected: "⚠ Backend Unavailable" (NOT marked as safe)

### Test 5: Missing API Key
1. Unset `GOOGLE_SAFE_BROWSING_API_KEY`
2. Restart backend
3. Expected: SCAN ERROR responses for all URLs

---

## Security

- **API key never exposed**: Stored only on backend via environment variables
- **Backend proxy**: All Safe Browsing API calls go through Flask backend
- **No hardcoded threats**: All detection uses the real Google Safe Browsing API
- **No unsafe DOM manipulation**: Uses `textContent` instead of `innerHTML`
- **Error handling**: Never marks a website as safe when API fails

---

## Git Commands

```cmd
cd "D:\Desktop\Safe-Browsing-Extension"
git status
git add .
git commit -m "Major improvements: UI redesign, secure backend, clean structure"
git push origin main
```

> **Note**: `.env` files are excluded by `.gitignore`. Your API key won't be committed.

---

## License

MIT License