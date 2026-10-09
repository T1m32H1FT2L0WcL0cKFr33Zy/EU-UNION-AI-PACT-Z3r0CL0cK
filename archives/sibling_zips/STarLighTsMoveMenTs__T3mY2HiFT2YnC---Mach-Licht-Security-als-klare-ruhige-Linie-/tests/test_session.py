"""
Tests for Session Management Module
"""

import pytest
import time
from mach_licht.session import SessionManager
from mach_licht.core import SecurityContext


def test_session_manager_creation():
    """Test creating a session manager."""
    sm = SessionManager()
    assert "active_sessions=0" in repr(sm)


def test_create_session():
    """Test creating a session."""
    sm = SessionManager()
    session_id = sm.create_session("alice")
    assert session_id is not None
    assert len(session_id) > 0


def test_get_session():
    """Test getting session data."""
    sm = SessionManager()
    session_id = sm.create_session("alice")
    
    session = sm.get_session(session_id)
    assert session is not None
    assert session["user_id"] == "alice"


def test_get_nonexistent_session():
    """Test getting a non-existent session."""
    sm = SessionManager()
    session = sm.get_session("nonexistent")
    assert session is None


def test_set_session_data():
    """Test setting data in a session."""
    sm = SessionManager()
    session_id = sm.create_session("alice")
    
    result = sm.set_session_data(session_id, "theme", "dark")
    assert result is True
    
    value = sm.get_session_data(session_id, "theme")
    assert value == "dark"


def test_get_session_data():
    """Test getting data from a session."""
    sm = SessionManager()
    session_id = sm.create_session("alice")
    
    sm.set_session_data(session_id, "language", "de")
    value = sm.get_session_data(session_id, "language")
    assert value == "de"


def test_get_nonexistent_session_data():
    """Test getting non-existent data from session."""
    sm = SessionManager()
    session_id = sm.create_session("alice")
    
    value = sm.get_session_data(session_id, "nonexistent_key")
    assert value is None


def test_destroy_session():
    """Test destroying a session."""
    sm = SessionManager()
    session_id = sm.create_session("alice")
    
    result = sm.destroy_session(session_id)
    assert result is True
    
    session = sm.get_session(session_id)
    assert session is None


def test_destroy_nonexistent_session():
    """Test destroying a non-existent session."""
    sm = SessionManager()
    result = sm.destroy_session("nonexistent")
    assert result is False


def test_session_expiration():
    """Test that sessions expire."""
    sm = SessionManager(session_timeout=1)  # 1 second timeout
    session_id = sm.create_session("alice")
    
    # Session should exist
    session = sm.get_session(session_id)
    assert session is not None
    
    # Wait for expiration
    time.sleep(1.5)
    
    # Session should be expired
    session = sm.get_session(session_id)
    assert session is None


def test_session_renewal():
    """Test that accessing session renews expiration."""
    sm = SessionManager(session_timeout=2)
    session_id = sm.create_session("alice")
    
    # Access session multiple times
    time.sleep(1)
    sm.get_session(session_id)
    time.sleep(1)
    session = sm.get_session(session_id)
    
    # Session should still be valid
    assert session is not None


def test_cleanup_expired_sessions():
    """Test cleaning up expired sessions."""
    sm = SessionManager(session_timeout=1)
    
    # Create multiple sessions
    sm.create_session("alice")
    sm.create_session("bob")
    sm.create_session("charlie")
    
    # Wait for expiration
    time.sleep(1.5)
    
    # Cleanup
    count = sm.cleanup_expired_sessions()
    assert count == 3


def test_session_with_metadata():
    """Test creating session with metadata."""
    sm = SessionManager()
    metadata = {"ip_address": "127.0.0.1", "user_agent": "Test Browser"}
    session_id = sm.create_session("alice", metadata)
    
    session = sm.get_session(session_id)
    assert session["metadata"]["ip_address"] == "127.0.0.1"


def test_session_manager_with_context():
    """Test session manager with security context."""
    ctx = SecurityContext("test_app")
    sm = SessionManager(context=ctx)
    
    session_id = sm.create_session("alice")
    assert session_id is not None


def test_session_manager_repr():
    """Test string representation."""
    sm = SessionManager(session_timeout=7200)
    repr_str = repr(sm)
    assert "SessionManager" in repr_str
    assert "7200" in repr_str
