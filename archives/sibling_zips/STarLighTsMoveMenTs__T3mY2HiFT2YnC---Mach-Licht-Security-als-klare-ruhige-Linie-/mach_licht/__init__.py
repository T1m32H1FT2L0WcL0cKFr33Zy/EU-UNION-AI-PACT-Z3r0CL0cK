"""
Mach Licht Security Framework
==============================

Security als klare, ruhige Linie, die Vertrauen in uns atmet.
(Security as a clear, calm line that breathes trust in us.)

This framework provides simple, trustworthy security primitives
with a focus on clarity and ease of use.
"""

__version__ = "0.1.0"
__author__ = "STarLighTsMoveMenTs"

from .core import SecurityContext
from .auth import Authenticator
from .crypto import SecureEncryption
from .session import SessionManager

__all__ = [
    "SecurityContext",
    "Authenticator",
    "SecureEncryption",
    "SessionManager",
]
