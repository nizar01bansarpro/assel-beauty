import hashlib
import hmac


def verify_webhook_signature(
    payload: bytes,
    signature: str,
    secret: str,
    *,
    header_prefix: str = "sha256=",
) -> bool:
    """Verify HMAC-SHA256 webhook signature from an incoming request."""
    if not secret:
        return False
    expected = hmac.new(
        secret.encode(),
        payload,
        hashlib.sha256,
    ).hexdigest()
    received = signature.removeprefix(header_prefix)
    return hmac.compare_digest(expected, received)


def make_hmac_signature(payload: bytes, secret: str) -> str:
    """Create HMAC-SHA256 signature for outgoing webhook requests."""
    sig = hmac.new(secret.encode(), payload, hashlib.sha256).hexdigest()
    return f"sha256={sig}"
