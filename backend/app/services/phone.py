import hashlib

import phonenumbers
from phonenumbers import PhoneNumberFormat

TEST_WHITELIST: frozenset[str] = frozenset({"0777307387"})


def normalize_moroccan_phone(raw: str) -> tuple[str, str]:
    """
    Returns (e164, national) or raises ValueError.

    Accepts:
      06XXXXXXXX, 07XXXXXXXX      (10-digit national with leading 0)
      6XXXXXXXX, 7XXXXXXXX        (9-digit, missing leading 0)
      +2126XXXXXXXX, +2127XXXXXXXX
      002126XXXXXXXX, 002127XXXXXXXX
    Normalizes to:
      E.164:    +212XXXXXXXXX
      National: 0XXXXXXXXX
    """
    raw = raw.strip().replace(" ", "").replace("-", "")

    # 002126... / 002127... → +2126... / +2127...
    if raw.startswith("00212"):
        raw = "+" + raw[2:]

    # 6XXXXXXXX or 7XXXXXXXX (9 digits, missing leading 0)
    if len(raw) == 9 and raw[0] in ("6", "7"):
        raw = "0" + raw

    try:
        parsed = phonenumbers.parse(raw, "MA")
    except phonenumbers.NumberParseException:
        raise ValueError("Invalid Moroccan phone number")

    if not phonenumbers.is_valid_number(parsed):
        raise ValueError("Invalid Moroccan phone number")

    if phonenumbers.region_code_for_number(parsed) != "MA":
        raise ValueError("Not a Moroccan phone number")

    nat = phonenumbers.format_number(parsed, PhoneNumberFormat.NATIONAL).replace(" ", "")
    if not (nat.startswith("06") or nat.startswith("07")):
        raise ValueError("Only Moroccan mobile numbers accepted (06/07)")

    e164 = phonenumbers.format_number(parsed, PhoneNumberFormat.E164)
    return e164, nat


def is_test_phone(raw: str) -> bool:
    """Check if the raw phone string (before normalization) is in the test whitelist."""
    clean = raw.strip().replace(" ", "").replace("-", "")
    return clean in TEST_WHITELIST


def hash_phone_sha256(e164: str) -> str:
    """SHA-256 hash of the E.164 phone number (lowercase) for CAPI user data."""
    return hashlib.sha256(e164.lower().encode()).hexdigest()


def phone_digits_only(e164: str) -> str:
    """Strip the leading '+' for platforms that require digits-only (e.g. Snapchat)."""
    return e164.lstrip("+")
