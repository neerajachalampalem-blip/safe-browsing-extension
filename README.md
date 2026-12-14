# Safe Browsing Chrome Extension

A Chrome Extension that detects potentially dangerous websites using the **Google Safe Browsing API v4**. It integrates with a Python Flask backend to scan URLs and identify threats such as phishing, malware, and unwanted software.

## Features

- **Real-Time Threat Detection:** Checks URLs using Google Safe Browsing API v4.
- **Manual URL Scanning:** Enter any URL and check its safety.
- **Current Tab Scanning:** Scan the website currently open in Chrome.
- **Threat Identification:** Detects MALWARE, SOCIAL_ENGINEERING, and UNWANTED_SOFTWARE.
- **Scan History:** Stores recent scan results.
- **Threat Blocking:** Redirects detected threats to a warning page.
- **Input Validation:** Rejects invalid URL formats.
- **Secure API Key Handling:** Keeps the Google API key on the backend instead of exposing it in frontend JavaScript.
- **Error Handling:** Displays scan errors when the backend or API is unavailable.
- **Chrome Manifest V3:** Uses the Chrome Extension Manifest V3 architecture.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Browser Extension | Chrome Manifest V3 |
| Backend | Python, Flask |
| Threat Intelligence | Google Safe Browsing API v4 |
| Testing Environment | Windows, PowerShell, Google Chrome |

## Project Structure

```text
safe-browsing-extension/
│
├── backend/
│   ├── backend.py
│   └── requirements.txt
│
├── extension/
│   ├── manifest.json
│   ├── background.js
│   ├── popup.html
│   ├── popup.js
│   ├── popup.css
│   ├── blocked.html
│   └── icons/
│
├── .env.example
├── .gitignore
├── INTERVIEW_PREP.md
├── LICENSE
└── README.md
```

## Prerequisites

- Python 3 installed
- Google Chrome browser
- Google Safe Browsing API key
- Git (optional)

## Setup and Installation

### 1. Clone the Repository

```bash
git clone https://github.com/neerajachalampalem-blip/safe-browsing-extension.git
cd safe-browsing-extension
```

### 2. Install Backend Dependencies

Open PowerShell:

```powershell
cd backend
pip install -r requirements.txt
```

### 3. Configure the Google Safe Browsing API Key

Obtain an API key through Google Cloud Console and enable the Safe Browsing API for your project.

Set the API key as a Windows user environment variable:

```powershell
[Environment]::SetEnvironmentVariable("GOOGLE_SAFE_BROWSING_API_KEY", "YOUR_API_KEY", "User")
```

Replace `YOUR_API_KEY` with your actual key.

Close and reopen PowerShell after setting the variable.

**Security:** Never commit your actual API key to GitHub. Keep `.env` and other secret files excluded using `.gitignore`.

### 4. Start the Flask Backend

```powershell
cd "D:\Desktop\Safe-Browsing-Extension\backend"
python backend.py
```

The backend runs at:

```text
http://localhost:5000
```

Check backend health:

```text
http://localhost:5000/api/health
```

### 5. Install the Chrome Extension

1. Open Google Chrome.
2. Visit `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the `extension` folder from the project directory.
6. Pin the extension to your Chrome toolbar.

## Usage

1. Start the Flask backend.
2. Open Chrome and click the Safe Browsing Extension icon.
3. Enter a URL and select **Scan URL**, or select **Scan Current Tab**.
4. View the scan result.

### Scan Results

| Status | Meaning |
|---|---|
| SAFE | No known threats were reported by the API. |
| THREAT DETECTED | A known threat was identified. |
| SCAN ERROR | The scan could not be completed. |

## Testing

Use the following URLs to test the extension:

| Test | URL | Expected Result |
|---|---|---|
| Safe Website | https://www.google.com | SAFE |
| Phishing Test | https://testsafebrowsing.appspot.com/s/phishing.html | THREAT DETECTED |
| Malware Test | https://testsafebrowsing.appspot.com/s/malware.html | THREAT DETECTED |
| Invalid URL | `not-a-valid-url` | SCAN ERROR |

These are test cases. Actual results depend on backend availability and API responses.

## Security Considerations

- The Google Safe Browsing API key is stored on the backend.
- Frontend JavaScript communicates with the Flask backend.
- The backend handles requests to the Google Safe Browsing API.
- Scan errors are not treated as safe results.
- `.gitignore` excludes local secrets and environment files.
- The extension uses Chrome Manifest V3.

**Note:** Google Safe Browsing results are based on known threat information. A SAFE result does not guarantee that a website is completely harmless.

## Future Improvements

- Add URL reputation scoring.
- Improve automatic threat blocking.
- Add detailed scan reports.
- Improve scan history and user experience.
- Add additional threat intelligence sources.

## License

This project is licensed under the MIT License. See
