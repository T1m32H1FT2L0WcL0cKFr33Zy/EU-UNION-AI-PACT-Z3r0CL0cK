"""
Tests for Authentication Module
"""

import pytest
from mach_licht.auth import Authenticator
from mach_licht.core import SecurityContext


def test_authenticator_creation():
    """Test creating an authenticator."""
    auth = Authenticator()
    assert repr(auth) == "Authenticator(users=0, active_tokens=0)"


def test_user_registration():
    """Test user registration."""
    auth = Authenticator()
    result = auth.register_user("alice", "secure_password")
    assert result is True


def test_duplicate_user_registration():
    """Test that duplicate registration fails."""
    auth = Authenticator()
    auth.register_user("alice", "password1")
    result = auth.register_user("alice", "password2")
    assert result is False


def test_invalid_registration():
    """Test invalid registration attempts."""
    auth = Authenticator()
    assert auth.register_user("", "password") is False
    assert auth.register_user("user", "") is False


def test_authentication_success():
    """Test successful authentication."""
    auth = Authenticator()
    auth.register_user("alice", "secure_password")
    token = auth.authenticate("alice", "secure_password")
    assert token is not None
    assert len(token) > 0


def test_authentication_failure_wrong_password():
    """Test authentication failure with wrong password."""
    auth = Authenticator()
    auth.register_user("alice", "secure_password")
    token = auth.authenticate("alice", "wrong_password")
    assert token is None


def test_authentication_failure_unknown_user():
    """Test authentication failure with unknown user."""
    auth = Authenticator()
    token = auth.authenticate("unknown", "password")
    assert token is None


def test_token_verification():
    """Test token verification."""
    auth = Authenticator()
    auth.register_user("alice", "secure_password")
    token = auth.authenticate("alice", "secure_password")
    
    username = auth.verify_token(token)
    assert username == "alice"


def test_invalid_token_verification():
    """Test verification of invalid token."""
    auth = Authenticator()
    username = auth.verify_token("invalid_token")
    assert username is None


def test_token_revocation():
    """Test token revocation."""
    auth = Authenticator()
    auth.register_user("alice", "secure_password")
    token = auth.authenticate("alice", "secure_password")
    
    # Token should be valid
    assert auth.verify_token(token) == "alice"
    
    # Revoke token
    result = auth.revoke_token(token)
    assert result is True
    
    # Token should now be invalid
    assert auth.verify_token(token) is None


def test_revoke_nonexistent_token():
    """Test revoking a non-existent token."""
    auth = Authenticator()
    result = auth.revoke_token("nonexistent_token")
    assert result is False


def test_authenticator_with_context():
    """Test authenticator with security context."""
    ctx = SecurityContext("test_app")
    auth = Authenticator(context=ctx)
    
    auth.register_user("alice", "password")
    token = auth.authenticate("alice", "password")
    assert token is not None


def test_user_metadata():
    """Test user registration with metadata."""
    auth = Authenticator()
    metadata = {"email": "alice@example.com", "role": "admin"}
    result = auth.register_user("alice", "password", metadata)
    assert result is True
