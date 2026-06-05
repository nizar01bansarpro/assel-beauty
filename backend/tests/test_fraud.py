import pytest

from app.services.fraud import decide_fraud_status


# ---------------------------------------------------------------------------
# Country check (takes priority)
# ---------------------------------------------------------------------------


def test_approve_low_risk_morocco():
    result = decide_fraud_status(
        risk_score=5,
        country="MA",
        is_anonymous=False,
        is_vpn=False,
        is_proxy=False,
        is_tor=False,
        is_hosting=False,
    )
    assert result == "approved"


def test_reject_non_morocco():
    result = decide_fraud_status(
        risk_score=5,
        country="FR",
        is_anonymous=False,
        is_vpn=False,
        is_proxy=False,
        is_tor=False,
        is_hosting=False,
    )
    assert result == "rejected_non_morocco"


def test_reject_non_morocco_us():
    result = decide_fraud_status(risk_score=1, country="US")
    assert result == "rejected_non_morocco"


def test_non_morocco_overrides_low_risk():
    """Even a very low risk score from outside Morocco is rejected."""
    result = decide_fraud_status(risk_score=0.1, country="DE")
    assert result == "rejected_non_morocco"


# ---------------------------------------------------------------------------
# Anonymizer check
# ---------------------------------------------------------------------------


def test_reject_tor():
    result = decide_fraud_status(
        risk_score=5,
        country="MA",
        is_tor=True,
        is_anonymous=False,
        is_vpn=False,
        is_proxy=False,
        is_hosting=False,
    )
    assert result == "rejected_anonymizer"


def test_reject_vpn():
    result = decide_fraud_status(risk_score=5, country="MA", is_vpn=True)
    assert result == "rejected_anonymizer"


def test_reject_proxy():
    result = decide_fraud_status(risk_score=5, country="MA", is_proxy=True)
    assert result == "rejected_anonymizer"


def test_reject_anonymous_flag():
    result = decide_fraud_status(risk_score=5, country="MA", is_anonymous=True)
    assert result == "rejected_anonymizer"


def test_allow_anonymizer_when_disabled():
    result = decide_fraud_status(
        risk_score=5,
        country="MA",
        is_tor=True,
        reject_anonymizer=False,
    )
    assert result == "approved"


def test_hosting_alone_does_not_reject_by_default():
    """Hosting provider alone does not trigger anonymizer rejection."""
    result = decide_fraud_status(
        risk_score=5,
        country="MA",
        is_hosting=True,
        is_anonymous=False,
        is_vpn=False,
        is_proxy=False,
        is_tor=False,
    )
    assert result == "approved"


# ---------------------------------------------------------------------------
# Risk score thresholds
# ---------------------------------------------------------------------------


def test_hold_mid_risk():
    result = decide_fraud_status(
        risk_score=45,
        country="MA",
        is_anonymous=False,
        is_vpn=False,
        is_proxy=False,
        is_tor=False,
        is_hosting=False,
    )
    assert result == "held_manual_review"


def test_reject_high_risk():
    result = decide_fraud_status(risk_score=75, country="MA")
    assert result == "rejected_high_risk"


def test_boundary_approve_threshold():
    """Score exactly at approve_below boundary → held (not approved)."""
    result = decide_fraud_status(risk_score=10.0, country="MA", approve_below=10.0)
    assert result == "held_manual_review"


def test_boundary_hold_threshold():
    """Score exactly at hold_below boundary → rejected_high_risk."""
    result = decide_fraud_status(risk_score=60.0, country="MA", hold_below=60.0)
    assert result == "rejected_high_risk"


def test_custom_thresholds():
    result = decide_fraud_status(
        risk_score=25,
        country="MA",
        approve_below=30.0,
        hold_below=50.0,
    )
    assert result == "approved"


def test_custom_require_country():
    result = decide_fraud_status(
        risk_score=5,
        country="FR",
        require_country="FR",
    )
    assert result == "approved"
