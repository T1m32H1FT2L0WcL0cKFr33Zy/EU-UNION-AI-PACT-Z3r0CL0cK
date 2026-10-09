"""
Authentication Module
=====================

Provides clear and trustworthy authentication mechanisms.
"""

import hashlib
import secrets
from typing import Optional, Dict, Any
from datetime import datetime, timedelta


class Authenticator:
    """
    A calm, clear authenticator that inspires trust.
    
    This authenticator provides simple yet secure authentication
    with transparent operations and clear error messages.
    """
    
    def __init__(self, context=None):
        """
        Initialize the authenticator.
        
        Args:
            context: Optional SecurityContext for logging and configuration
        """
        self.context = context
        self._users: Dict[str, Dict[str, Any]] = {}
        self._tokens: Dict[str, Dict[str, Any]] = {}
    
    def register_user(self, username: str, password: str, 
                     metadata: Optional[Dict[str, Any]] = None) -> bool:
        """
        Register a new user with clarity and trust.
        
        Args:
            username: Username for the new user
            password: Password (will be securely hashed)
            metadata: Optional user metadata
            
        Returns:
            True if registration successful, False otherwise
        """
        if not username or not password:
            if self.context:
                self.context.log_security_event(
                    "REGISTRATION_FAILED", 
                    "Invalid username or password"
                )
            return False
        
        if username in self._users:
            if self.context:
                self.context.log_security_event(
                    "REGISTRATION_FAILED", 
                    f"User '{username}' already exists"
                )
            return False
        
        # Hash the password securely
        salt = secrets.token_hex(16)
        password_hash = self._hash_password(password, salt)
        
        self._users[username] = {
            "password_hash": password_hash,
            "salt": salt,
            "created_at": datetime.utcnow(),
            "metadata": metadata or {}
        }
        
        if self.context:
            self.context.log_security_event(
                "USER_REGISTERED", 
                f"User '{username}' registered successfully"
            )
        
        return True
    
    def authenticate(self, username: str, password: str) -> Optional[str]:
        """
        Authenticate a user and return a token if successful.
        
        Args:
            username: Username to authenticate
            password: Password to verify
            
        Returns:
            Authentication token if successful, None otherwise
        """
        if username not in self._users:
            if self.context:
                self.context.log_security_event(
                    "AUTH_FAILED", 
                    f"User '{username}' not found"
                )
            return None
        
        user = self._users[username]
        password_hash = self._hash_password(password, user["salt"])
        
        if password_hash != user["password_hash"]:
            if self.context:
                self.context.log_security_event(
                    "AUTH_FAILED", 
                    f"Invalid password for user '{username}'"
                )
            return None
        
        # Generate a secure token
        token = secrets.token_urlsafe(32)
        self._tokens[token] = {
            "username": username,
            "created_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(hours=24)
        }
        
        if self.context:
            self.context.log_security_event(
                "AUTH_SUCCESS", 
                f"User '{username}' authenticated successfully"
            )
        
        return token
    
    def verify_token(self, token: str) -> Optional[str]:
        """
        Verify an authentication token.
        
        Args:
            token: Token to verify
            
        Returns:
            Username if token is valid, None otherwise
        """
        if token not in self._tokens:
            return None
        
        token_data = self._tokens[token]
        
        # Check expiration
        if datetime.utcnow() > token_data["expires_at"]:
            del self._tokens[token]
            if self.context:
                self.context.log_security_event(
                    "TOKEN_EXPIRED", 
                    f"Token for user '{token_data['username']}' has expired"
                )
            return None
        
        return token_data["username"]
    
    def revoke_token(self, token: str) -> bool:
        """
        Revoke an authentication token.
        
        Args:
            token: Token to revoke
            
        Returns:
            True if token was revoked, False if token didn't exist
        """
        if token in self._tokens:
            username = self._tokens[token]["username"]
            del self._tokens[token]
            if self.context:
                self.context.log_security_event(
                    "TOKEN_REVOKED", 
                    f"Token for user '{username}' revoked"
                )
            return True
        return False
    
    @staticmethod
    def _hash_password(password: str, salt: str) -> str:
        """
        Hash a password with salt using SHA-256.
        
        Args:
            password: Password to hash
            salt: Salt to use
            
        Returns:
            Hexadecimal hash string
        """
        return hashlib.sha256(f"{password}{salt}".encode()).hexdigest()
    
    def __repr__(self) -> str:
        return f"Authenticator(users={len(self._users)}, active_tokens={len(self._tokens)})"
