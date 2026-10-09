# Project Structure

```
T3mY2HiFT2YnC---Mach-Licht-Security-als-klare-ruhige-Linie-/
│
├── README.md                      # Comprehensive project documentation
├── setup.py                       # Python package setup and dependencies
├── .gitignore                     # Git ignore configuration
│
├── mach_licht/                    # Main package directory
│   ├── __init__.py               # Package initialization and exports
│   ├── core.py                   # SecurityContext - Foundation for security operations
│   ├── auth.py                   # Authenticator - Token-based authentication
│   ├── crypto.py                 # SecureEncryption - Encryption utilities
│   └── session.py                # SessionManager - Session handling
│
├── tests/                         # Comprehensive test suite
│   ├── __init__.py
│   ├── test_core.py              # Tests for SecurityContext (7 tests)
│   ├── test_auth.py              # Tests for Authenticator (13 tests)
│   ├── test_crypto.py            # Tests for SecureEncryption (12 tests)
│   └── test_session.py           # Tests for SessionManager (15 tests)
│
└── examples/                      # Usage examples
    └── basic_usage.py            # Comprehensive example demonstrating all features
```

## Test Coverage

- **Total Coverage**: 92%
- **47 Tests**: All passing ✓
- **Security Context**: 95% coverage
- **Authenticator**: 86% coverage
- **Encryption**: 98% coverage
- **Session Manager**: 91% coverage

## Module Overview

### SecurityContext (core.py)
- Centralized security configuration
- Security level management (minimal, standard, high, maximum)
- Comprehensive logging system
- Event tracking

### Authenticator (auth.py)
- User registration with password hashing
- Token-based authentication
- Token verification and revocation
- User metadata support

### SecureEncryption (crypto.py)
- Fernet (AES) encryption
- Password-based key derivation
- Clear encrypt/decrypt API
- Error handling

### SessionManager (session.py)
- Session creation and destruction
- Automatic expiration
- Data storage per session
- Cleanup utilities

## Philosophy

**Mach Licht** = "Make Light"

The framework embodies three core principles:

1. **Klarheit (Clarity)**: Simple, self-explanatory APIs
2. **Ruhe (Calm)**: Predictable, reliable behavior
3. **Vertrauen (Trust)**: Transparent operations with comprehensive logging
