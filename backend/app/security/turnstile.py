import urllib.request
import urllib.parse
import json
from typing import Tuple
from backend.app.core.config import settings

def verify_turnstile_token(token: str, remote_ip: str = "") -> Tuple[bool, str]:
    """
    Validates Cloudflare Turnstile CAPTCHA response with Cloudflare's siteverify API.
    In development or if secret key is not set, gracefully allows requests.
    """
    secret = settings.CLOUDFLARE_TURNSTILE_SECRET_KEY
    if not secret or not secret.strip():
        # Dev mode pass-through
        return True, "Turnstile bypassed (Development / Key unconfigured)"

    if not token or not token.strip():
        return False, "Missing Cloudflare Turnstile verification token"

    url = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
    data = urllib.parse.urlencode({
        "secret": secret,
        "response": token.strip(),
        "remoteip": remote_ip
    }).encode("utf-8")

    try:
        req = urllib.request.Request(url, data=data, method="POST")
        with urllib.request.urlopen(req, timeout=5) as response:
            result = json.loads(response.read().decode("utf-8"))
            if result.get("success"):
                return True, "Verification successful"
            else:
                error_codes = result.get("error-codes", ["Verification failed"])
                return False, f"Turnstile failed: {', '.join(error_codes)}"
    except Exception as e:
        return False, f"Cloudflare Turnstile verification error: {str(e)}"
