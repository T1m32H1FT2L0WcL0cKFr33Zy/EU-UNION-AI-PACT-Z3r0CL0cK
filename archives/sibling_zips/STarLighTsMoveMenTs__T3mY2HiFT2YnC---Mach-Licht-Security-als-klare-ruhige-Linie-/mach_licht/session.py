"""
Session Management Module
=========================

Provides clear and trustworthy session management.
"""

import secrets
from typing import Dict, Any, Optional
from datetime import datetime, timedelta


class SessionManager:
    """
    A calm session manager that inspires trust.
    
    This manager provides simple, secure session handling
    with transparent state management.
    """
    
    def __init__(self, context=None, session_timeout: int = 3600):
        """
        Initialize the session manager.
        
        Args:
            context: Optional SecurityContext for logging
            session_timeout: Session timeout in seconds (default: 1 hour)
        """
        self.context = context
        self.session_timeout = session_timeout
        self._sessions: Dict[str, Dict[str, Any]] = {}
        
        if self.context:
            self.context.log_security_event(
                "SESSION_MANAGER_INITIALIZED",
                f"Session manager initialized (timeout: {session_timeout}s)"
            )
    
    def create_session(self, user_id: str, 
                      metadata: Optional[Dict[str, Any]] = None) -> str:
        """
        Create a new session with clarity.
        
        Args:
            user_id: User identifier for the session
            metadata: Optional session metadata
            
        Returns:
            Session ID
        """
        session_id = secrets.token_urlsafe(32)
        
        self._sessions[session_id] = {
            "user_id": user_id,
            "created_at": datetime.utcnow(),
            "last_accessed": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(seconds=self.session_timeout),
            "metadata": metadata or {},
            "data": {}
        }
        
        if self.context:
            self.context.log_security_event(
                "SESSION_CREATED",
                f"Session created for user '{user_id}'"
            )
        
        return session_id
    
    def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        """
        Get session data.
        
        Args:
            session_id: Session identifier
            
        Returns:
            Session data if valid, None otherwise
        """
        if session_id not in self._sessions:
            return None
        
        session = self._sessions[session_id]
        
        # Check expiration
        if datetime.utcnow() > session["expires_at"]:
            self.destroy_session(session_id)
            if self.context:
                self.context.log_security_event(
                    "SESSION_EXPIRED",
                    f"Session '{session_id[:8]}...' has expired"
                )
            return None
        
        # Update last accessed time and extend expiration
        session["last_accessed"] = datetime.utcnow()
        session["expires_at"] = datetime.utcnow() + timedelta(seconds=self.session_timeout)
        
        return session
    
    def set_session_data(self, session_id: str, key: str, value: Any) -> bool:
        """
        Set data in a session.
        
        Args:
            session_id: Session identifier
            key: Data key
            value: Data value
            
        Returns:
            True if successful, False otherwise
        """
        session = self.get_session(session_id)
        if session is None:
            return False
        
        session["data"][key] = value
        return True
    
    def get_session_data(self, session_id: str, key: str) -> Optional[Any]:
        """
        Get data from a session.
        
        Args:
            session_id: Session identifier
            key: Data key
            
        Returns:
            Data value if exists, None otherwise
        """
        session = self.get_session(session_id)
        if session is None:
            return None
        
        return session["data"].get(key)
    
    def destroy_session(self, session_id: str) -> bool:
        """
        Destroy a session with clarity.
        
        Args:
            session_id: Session identifier
            
        Returns:
            True if session was destroyed, False if it didn't exist
        """
        if session_id in self._sessions:
            user_id = self._sessions[session_id]["user_id"]
            del self._sessions[session_id]
            
            if self.context:
                self.context.log_security_event(
                    "SESSION_DESTROYED",
                    f"Session for user '{user_id}' destroyed"
                )
            return True
        return False
    
    def cleanup_expired_sessions(self) -> int:
        """
        Clean up expired sessions.
        
        Returns:
            Number of sessions cleaned up
        """
        now = datetime.utcnow()
        expired = [
            sid for sid, session in self._sessions.items()
            if now > session["expires_at"]
        ]
        
        for sid in expired:
            del self._sessions[sid]
        
        if expired and self.context:
            self.context.log_security_event(
                "SESSIONS_CLEANED",
                f"Cleaned up {len(expired)} expired sessions"
            )
        
        return len(expired)
    
    def __repr__(self) -> str:
        return f"SessionManager(active_sessions={len(self._sessions)}, timeout={self.session_timeout}s)"
