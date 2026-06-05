import pytest

from app.services.phone import normalize_moroccan_phone, is_test_phone


def test_normalize_06():
    e164, nat = normalize_moroccan_phone("0612345678")
    assert e164 == "+212612345678"
    assert nat == "0612345678"


def test_normalize_07():
    e164, nat = normalize_moroccan_phone("0712345678")
    assert e164 == "+212712345678"
    assert nat == "0712345678"


def test_normalize_plus212():
    e164, nat = normalize_moroccan_phone("+212612345678")
    assert e164 == "+212612345678"
    assert nat == "0612345678"


def test_normalize_00212():
    e164, nat = normalize_moroccan_phone("00212612345678")
    assert e164 == "+212612345678"
    assert nat == "0612345678"


def test_normalize_short():
    e164, nat = normalize_moroccan_phone("612345678")
    assert e164 == "+212612345678"
    assert nat == "0612345678"


def test_normalize_with_spaces():
    e164, nat = normalize_moroccan_phone("06 12 34 56 78")
    assert e164 == "+212612345678"


def test_normalize_with_dashes():
    e164, nat = normalize_moroccan_phone("06-12-34-56-78")
    assert e164 == "+212612345678"


def test_reject_non_moroccan():
    with pytest.raises(ValueError):
        normalize_moroccan_phone("+33612345678")


def test_reject_landline():
    # Moroccan landline 05XXXXXXXX is not accepted (not 06/07)
    with pytest.raises(ValueError):
        normalize_moroccan_phone("0522123456")


def test_reject_empty():
    with pytest.raises(ValueError):
        normalize_moroccan_phone("")


def test_reject_garbage():
    with pytest.raises(ValueError):
        normalize_moroccan_phone("not-a-phone")


def test_test_whitelist_exact_match():
    assert is_test_phone("0777307387") is True


def test_test_whitelist_e164_does_not_match():
    # Only the raw string "0777307387" is in the whitelist, not the E.164 form
    assert is_test_phone("+212777307387") is False


def test_test_whitelist_regular_number():
    assert is_test_phone("0612345678") is False


def test_test_whitelist_strips_spaces():
    assert is_test_phone(" 0777307387 ") is True
