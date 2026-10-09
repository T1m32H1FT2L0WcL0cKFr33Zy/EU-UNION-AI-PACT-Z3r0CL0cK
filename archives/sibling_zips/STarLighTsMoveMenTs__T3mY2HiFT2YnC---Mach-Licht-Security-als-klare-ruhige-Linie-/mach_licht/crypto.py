"""
Cryptography Module
===================

Provides clear, trustworthy encryption utilities.
"""

from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.backends import default_backend
from typing import Optional
import base64


class SecureEncryption:
    """
    A transparent encryption system that inspires trust.
    
    This class provides simple, secure encryption with clear APIs
    and trustworthy cryptographic primitives.
    """
    
    def __init__(self, key: Optional[bytes] = None, context=None):
        """
        Initialize the encryption system.
        
        Args:
            key: Optional encryption key (will generate if not provided)
            context: Optional SecurityContext for logging
        """
        self.context = context
        if key is None:
            key = Fernet.generate_key()
        self._cipher = Fernet(key)
        self._key = key
        
        if self.context:
            self.context.log_security_event(
                "ENCRYPTION_INITIALIZED",
                "Encryption system initialized with secure key"
            )
    
    @classmethod
    def from_password(cls, password: str, salt: Optional[bytes] = None,
                     context=None) -> 'SecureEncryption':
        """
        Create an encryption instance from a password.
        
        Args:
            password: Password to derive key from
            salt: Optional salt (will generate if not provided)
            context: Optional SecurityContext
            
        Returns:
            SecureEncryption instance
        """
        if salt is None:
            salt = b'mach_licht_default_salt_32bytes!'  # In production, use random salt
        
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt,
            iterations=100000,
            backend=default_backend()
        )
        key = base64.urlsafe_b64encode(kdf.derive(password.encode()))
        
        return cls(key=key, context=context)
    
    def encrypt(self, data: str) -> str:
        """
        Encrypt data with clarity and trust.
        
        Args:
            data: String data to encrypt
            
        Returns:
            Encrypted data as base64 string
        """
        if not isinstance(data, str):
            raise TypeError("Data must be a string")
        
        encrypted = self._cipher.encrypt(data.encode())
        
        if self.context:
            self.context.log_security_event(
                "DATA_ENCRYPTED",
                f"Data encrypted ({len(data)} bytes)"
            )
        
        return encrypted.decode()
    
    def decrypt(self, encrypted_data: str) -> str:
        """
        Decrypt data with clarity and trust.
        
        Args:
            encrypted_data: Encrypted data as base64 string
            
        Returns:
            Decrypted data as string
            
        Raises:
            ValueError: If decryption fails
        """
        try:
            decrypted = self._cipher.decrypt(encrypted_data.encode())
            
            if self.context:
                self.context.log_security_event(
                    "DATA_DECRYPTED",
                    f"Data decrypted successfully"
                )
            
            return decrypted.decode()
        except Exception as e:
            if self.context:
                self.context.log_security_event(
                    "DECRYPTION_FAILED",
                    f"Decryption failed: {str(e)}"
                )
            raise ValueError(f"Decryption failed: {str(e)}")
    
    def get_key(self) -> bytes:
        """
        Get the encryption key.
        
        Returns:
            Encryption key as bytes
        """
        return self._key
    
    def __repr__(self) -> str:
        return "SecureEncryption(key=***hidden***)"
