"""
Tests for Cryptography Module
"""

import pytest
from mach_licht.crypto import SecureEncryption
from mach_licht.core import SecurityContext


def test_encryption_creation():
    """Test creating an encryption instance."""
    enc = SecureEncryption()
    assert enc is not None


def test_encryption_from_password():
    """Test creating encryption from password."""
    enc = SecureEncryption.from_password("my_password")
    assert enc is not None


def test_encrypt_decrypt():
    """Test basic encryption and decryption."""
    enc = SecureEncryption()
    
    original = "Hello, World!"
    encrypted = enc.encrypt(original)
    decrypted = enc.decrypt(encrypted)
    
    assert decrypted == original
    assert encrypted != original


def test_encrypt_decrypt_with_special_chars():
    """Test encryption with special characters."""
    enc = SecureEncryption()
    
    original = "Special chars: äöü ß € 你好 🔒"
    encrypted = enc.encrypt(original)
    decrypted = enc.decrypt(encrypted)
    
    assert decrypted == original


def test_encrypt_empty_string():
    """Test encrypting empty string."""
    enc = SecureEncryption()
    
    original = ""
    encrypted = enc.encrypt(original)
    decrypted = enc.decrypt(encrypted)
    
    assert decrypted == original


def test_encrypt_long_text():
    """Test encrypting long text."""
    enc = SecureEncryption()
    
    original = "A" * 10000
    encrypted = enc.encrypt(original)
    decrypted = enc.decrypt(encrypted)
    
    assert decrypted == original


def test_decrypt_with_wrong_key():
    """Test that decryption fails with wrong key."""
    enc1 = SecureEncryption()
    enc2 = SecureEncryption()
    
    encrypted = enc1.encrypt("secret")
    
    with pytest.raises(ValueError):
        enc2.decrypt(encrypted)


def test_decrypt_invalid_data():
    """Test that decrypting invalid data raises error."""
    enc = SecureEncryption()
    
    with pytest.raises(ValueError):
        enc.decrypt("invalid_encrypted_data")


def test_encrypt_non_string():
    """Test that encrypting non-string raises TypeError."""
    enc = SecureEncryption()
    
    with pytest.raises(TypeError):
        enc.encrypt(123)


def test_get_key():
    """Test getting the encryption key."""
    enc = SecureEncryption()
    key = enc.get_key()
    assert key is not None
    assert isinstance(key, bytes)


def test_encryption_with_context():
    """Test encryption with security context."""
    ctx = SecurityContext("test_app")
    enc = SecureEncryption(context=ctx)
    
    encrypted = enc.encrypt("test data")
    decrypted = enc.decrypt(encrypted)
    assert decrypted == "test data"


def test_encryption_repr():
    """Test string representation."""
    enc = SecureEncryption()
    repr_str = repr(enc)
    assert "SecureEncryption" in repr_str
    assert "***hidden***" in repr_str
