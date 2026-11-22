import os
import logging
import requests
from typing import Dict, Any, Optional

logger = logging.getLogger("scholarsetu.sms")

class SMSDeliveryResult:
    def __init__(self, success: bool, provider: str, message_id: Optional[str] = None, error: Optional[str] = None):
        self.success = success
        self.provider = provider
        self.message_id = message_id
        self.error = error

def send_sms_otp(phone: str, otp: str, environment: str = "development") -> Dict[str, Any]:
    """
    Delivers a 6-digit verification OTP to the target mobile number.
    Checks for configured production SMS providers:
    1. Twilio
    2. Fast2SMS (Indian Gateway)
    3. MSG91 (Indian DLT Gateway)
    4. Development Fallback (Console audit delivery)
    """
    twilio_sid = os.getenv("TWILIO_ACCOUNT_SID")
    twilio_token = os.getenv("TWILIO_AUTH_TOKEN")
    twilio_from = os.getenv("TWILIO_PHONE_NUMBER")

    fast2sms_key = os.getenv("FAST2SMS_API_KEY")
    msg91_key = os.getenv("MSG91_AUTH_KEY")

    message_body = f"<#> Your ScholarSetu AI verification code is {otp}. Valid for 5 minutes. Do not share this OTP."

    # 1. Twilio Provider
    if twilio_sid and twilio_token and twilio_from:
        try:
            url = f"https://api.twilio.com/2010-04-01/Accounts/{twilio_sid}/Messages.json"
            formatted_phone = phone if phone.startswith("+") else f"+91{phone}"
            res = requests.post(
                url,
                data={"From": twilio_from, "To": formatted_phone, "Body": message_body},
                auth=(twilio_sid, twilio_token),
                timeout=10
            )
            if res.status_code in (200, 201):
                return {
                    "success": True,
                    "provider": "twilio",
                    "status": "delivered",
                    "sid": res.json().get("sid")
                }
            else:
                logger.error(f"Twilio SMS delivery failed: {res.status_code} - {res.text}")
                return {
                    "success": False,
                    "provider": "twilio",
                    "error": f"Twilio rejected dispatch: {res.text}"
                }
        except Exception as ex:
            logger.error(f"Twilio network error: {ex}")
            return {"success": False, "provider": "twilio", "error": str(ex)}

    # 2. Fast2SMS Provider (India Direct)
    if fast2sms_key:
        try:
            url = "https://www.fast2sms.com/dev/bulkV2"
            headers = {"authorization": fast2sms_key}
            payload = {
                "variables_values": otp,
                "route": "otp",
                "numbers": phone[-10:]
            }
            res = requests.post(url, data=payload, headers=headers, timeout=10)
            if res.status_code == 200 and res.json().get("return"):
                return {
                    "success": True,
                    "provider": "fast2sms",
                    "status": "delivered"
                }
            else:
                logger.error(f"Fast2SMS delivery failed: {res.text}")
                return {"success": False, "provider": "fast2sms", "error": res.text}
        except Exception as ex:
            return {"success": False, "provider": "fast2sms", "error": str(ex)}

    # 3. MSG91 Provider
    if msg91_key:
        try:
            template_id = os.getenv("MSG91_TEMPLATE_ID", "")
            url = f"https://control.msg91.com/api/v5/otp?template_id={template_id}&mobile={phone[-10:]}&authkey={msg91_key}&otp={otp}"
            res = requests.get(url, timeout=10)
            if res.status_code == 200:
                return {"success": True, "provider": "msg91", "status": "delivered"}
            return {"success": False, "provider": "msg91", "error": res.text}
        except Exception as ex:
            return {"success": False, "provider": "msg91", "error": str(ex)}

    # 4. No external provider configured
    if environment == "production":
        return {
            "success": False,
            "provider": "none",
            "error": "No production SMS gateway configured. Missing TWILIO_ACCOUNT_SID, FAST2SMS_API_KEY, or MSG91_AUTH_KEY in environment."
        }

    # Development logging delivery
    logger.info(f"[DEV SMS GATEWAY] >>> Dispatched OTP {otp} to {phone} <<<")
    return {
        "success": True,
        "provider": "development_console",
        "status": "dev_delivered",
        "debug_otp": otp,
        "note": "Development environment: SMS delivered to console."
    }
