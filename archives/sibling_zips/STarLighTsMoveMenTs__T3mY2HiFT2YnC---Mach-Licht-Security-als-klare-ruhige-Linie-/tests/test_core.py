"""
Tests for Core Security Context
"""

import pytest
from mach_licht.core import SecurityContext


def test_security_context_creation():
    """Test creating a security context."""
    ctx = SecurityContext("test_app")
    assert ctx.app_name == "test_app"
    assert ctx.security_level == "standard"


def test_security_context_with_config():
    """Test creating a security context with configuration."""
    config = {"security_level": "high", "log_level": "DEBUG"}
    ctx = SecurityContext("test_app", config)
    assert ctx.security_level == "high"


def test_security_level_change():
    """Test changing security level."""
    ctx = SecurityContext("test_app")
    ctx.set_security_level("high")
    assert ctx.security_level == "high"
    
    ctx.set_security_level("maximum")
    assert ctx.security_level == "maximum"


def test_invalid_security_level():
    """Test that invalid security level raises error."""
    ctx = SecurityContext("test_app")
    with pytest.raises(ValueError):
        ctx.set_security_level("invalid")


def test_security_context_validation():
    """Test security context validation."""
    ctx = SecurityContext("test_app")
    assert ctx.validate() is True


def test_security_event_logging():
    """Test security event logging."""
    ctx = SecurityContext("test_app")
    # Should not raise any errors
    ctx.log_security_event("TEST_EVENT", "Test details")


def test_security_context_repr():
    """Test string representation."""
    ctx = SecurityContext("test_app")
    repr_str = repr(ctx)
    assert "test_app" in repr_str
    assert "standard" in repr_str
