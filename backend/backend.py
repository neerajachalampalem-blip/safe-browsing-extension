import os
from flask import Flask, request, jsonify
import requests

app = Flask(__name__)

# Read API key from environment variables - NEVER hardcode in source
GOOGLE_SB_API_KEY = os.environ.get("GOOGLE_SAFE_BROWSING_API_KEY")

# Google Safe Browsing API v4 endpoint
SB_API_URL = "https://safebrowsing.googleapis.com/v4/threatMatches:find"

# Default threat types for the request
DEFAULT_THREAT_TYPES = [
    "MALWARE",
    "SOCIAL_ENGINEERING",
    "UNWANTED_SOFTWARE",
    "POTENTIALLY_HARMFUL_APPLICATION"
]

DEFAULT_PLATFORM_TYPE = "ANY_PLATFORM"
DEFAULT_THREAT_ENTRY_TYPE = "URL"

def validate_url(url):
    """Basic URL validation."""
    if not url:
        return False, "URL is required"
    # Must have a valid scheme
    if not url.startswith(("http://", "https://")):
        return False, "URL must start with http:// or https://"
    return True, ""

@app.route("/api/scan", methods=["POST"])
def scan_url():
    """
    Scan a URL using Google Safe Browsing API.
    Returns structured JSON with threat information.
    """
    # Validate API key is configured
    if not GOOGLE_SB_API_KEY:
        return jsonify({
            "status": "SCAN_ERROR",
            "error": "Google Safe Browsing API key not configured",
            "message": "Please set the GOOGLE_SAFE_BROWSING_API_KEY environment variable."
        }), 500

    # Get and validate URL from request
    data = request.get_json()
    if not data:
        return jsonify({
            "status": "SCAN_ERROR",
            "error": "No request data provided"
        }), 400

    url = data.get("url", "").strip()
    if not url:
        return jsonify({
            "status": "SCAN_ERROR",
            "error": "URL is required"
        }), 400

    # Validate URL format
    is_valid, error_msg = validate_url(url)
    if not is_valid:
        return jsonify({
            "status": "SCAN_ERROR",
            "error": error_msg
        }), 400

    # Prepare the request body for Google Safe Browsing API v4
    body = {
        "client": {
            "clientId": "chrome-extension-safe-browsing",
            "clientVersion": "1.0"
        },
        "threatInfo": {
            "threatTypes": DEFAULT_THREAT_TYPES,
            "platformTypes": [DEFAULT_PLATFORM_TYPE],
            "threatEntryTypes": [DEFAULT_THREAT_ENTRY_TYPE],
            "threatEntries": [
                {"url": url}
            ]
        }

    try:
        # Make request to Google Safe Browsing API with timeout
        response = requests.post(
            SB_API_URL,
            json=body,
            params={"key": GOOGLE_SB_API_KEY},
            timeout=10  # 10-second timeout
        )

        # Handle non-200 responses
        if response.status_code != 200:
            error_detail = ""
            try:
                error_data = response.json()
                error_detail = error_data.get("error", {}).get("message", "")
            except Exception:
                error_detail = response.text[:200]
            return jsonify({
                "status": "SCAN_ERROR",
                "error": f"API returned status {response.status_code}",
                "message": error_detail
            }), 502

        # Parse the response
        result = response.json()

        # Check if there are threat matches
        if result and result.get("matches"):
            # Extract threat categories from the matches
            threat_categories = []
            for match in result["matches"]:
                threat_type = match.get("threatType", "")
                if threat_type:
                    threat_categories.append(threat_type)

            return jsonify({
                "status": "THREAT DETECTED",
                "threats": threat_categories,
                "url": url,
                "message": f"Threat(s) detected: {', '.join(threat_categories) or 'unknown threat'}"
            })

        # No matches found - URL is safe
        return jsonify({
            "status": "SAFE",
            "url": url,
            "message": "No threats detected. The URL appears safe."
        })

    except requests.exceptions.Timeout:
        return jsonify({
            "status": "SCAN_ERROR",
            "error": "Request timed out",
            "message": "The Safe Browsing API request timed out. Please try again."
        }), 504

    except requests.exceptions.ConnectionError:
        return jsonify({
            "status": "SCAN_ERROR",
            "error": "Connection error",
            "message": "Could not connect to the Safe Browsing API. Check your network connection."
        }), 503

    except requests.exceptions.RequestException as e:
        return jsonify({
            "status": "SCAN_ERROR",
            "error": "Request failed",
            "message": f"An error occurred while scanning: {str(e)[:200]}"
        }), 500

@app.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "healthy",
        "api_key_configured": GOOGLE_SB_API_KEY is not None
    })


if __name__ == "__main__":
    # Get port from environment variable or default to 5000
    port = int(os.environ.get("PORT", 5000))
    # Use host=0.0.0.0 to make it accessible from the container/Network
    app.run(host="0.0.0.0", port=port)