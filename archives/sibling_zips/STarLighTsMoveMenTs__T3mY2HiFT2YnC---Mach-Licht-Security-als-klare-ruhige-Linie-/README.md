# Mach Licht Security Framework

**Security als klare, ruhige Linie, die Vertrauen in uns atmet.**  
*(Security as a clear, calm line that breathes trust in us.)*

---

## 🔒 Philosophy

Mach Licht is a Python security framework built on three core principles:

- **Klarheit (Clarity)**: Simple, transparent APIs that are easy to understand and use
- **Ruhe (Calm)**: Reliable, predictable behavior that doesn't surprise users
- **Vertrauen (Trust)**: Solid cryptographic foundations with comprehensive logging

## ✨ Features

- **Security Context**: Centralized security configuration and event logging
- **Authentication**: Simple user registration and token-based authentication
- **Encryption**: Clear encryption/decryption with modern cryptography
- **Session Management**: Transparent session handling with automatic expiration
- **Trust-First Design**: Every component logs security events clearly

## 🚀 Quick Start

### Installation

```bash
pip install -e .
```

For development:

```bash
pip install -e ".[dev]"
```

### Basic Usage

```python
from mach_licht import SecurityContext, Authenticator, SecureEncryption, SessionManager

# Create a security context
ctx = SecurityContext("my_app", {"security_level": "high"})

# Set up authentication
auth = Authenticator(context=ctx)
auth.register_user("alice", "secure_password")
token = auth.authenticate("alice", "secure_password")

# Use encryption
enc = SecureEncryption.from_password("master_password", context=ctx)
encrypted = enc.encrypt("Secret data")
decrypted = enc.decrypt(encrypted)

# Manage sessions
sm = SessionManager(context=ctx)
session_id = sm.create_session("alice")
sm.set_session_data(session_id, "theme", "dark")
```

## 📚 Components

### SecurityContext

The foundation of the framework - provides logging and configuration.

```python
from mach_licht import SecurityContext

ctx = SecurityContext("app_name", {
    "security_level": "high",  # minimal, standard, high, maximum
    "log_level": "INFO"
})

ctx.log_security_event("USER_ACTION", "User performed action")
```

### Authenticator

Simple, secure user authentication with tokens.

```python
from mach_licht import Authenticator

auth = Authenticator(context=ctx)

# Register users
auth.register_user("username", "password", metadata={"email": "user@example.com"})

# Authenticate
token = auth.authenticate("username", "password")

# Verify tokens
username = auth.verify_token(token)

# Revoke tokens
auth.revoke_token(token)
```

### SecureEncryption

Transparent encryption using proven cryptography (Fernet/AES).

```python
from mach_licht import SecureEncryption

# Generate a new key
enc = SecureEncryption(context=ctx)

# Or derive from a password
enc = SecureEncryption.from_password("master_password", context=ctx)

# Encrypt and decrypt
encrypted = enc.encrypt("sensitive data")
decrypted = enc.decrypt(encrypted)
```

### SessionManager

Clear session management with automatic expiration.

```python
from mach_licht import SessionManager

sm = SessionManager(context=ctx, session_timeout=3600)  # 1 hour

# Create sessions
session_id = sm.create_session("user_id", metadata={"ip": "127.0.0.1"})

# Store and retrieve data
sm.set_session_data(session_id, "key", "value")
value = sm.get_session_data(session_id, "key")

# Cleanup
sm.destroy_session(session_id)
sm.cleanup_expired_sessions()
```

## 🧪 Testing

Run the comprehensive test suite:

```bash
pytest tests/
```

With coverage:

```bash
pytest --cov=mach_licht tests/
```

## 📖 Examples

Check the `examples/` directory for complete usage examples:

```bash
python examples/basic_usage.py
```

## 🔐 Security Levels

The framework supports four security levels:

- **minimal**: Basic security features
- **standard**: Recommended for most applications (default)
- **high**: Enhanced security for sensitive applications
- **maximum**: Maximum security for critical systems

## 🌟 Design Principles

1. **Clarity over Complexity**: Every API is designed to be self-explanatory
2. **Calm over Chaos**: Predictable behavior, no surprises
3. **Trust over Obscurity**: Open logging, clear error messages
4. **Simplicity over Features**: Core security done right

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please ensure:

- Code follows the clarity and simplicity principles
- All tests pass
- New features include tests
- Documentation is updated

## 💡 Why "Mach Licht"?

*"Mach Licht"* (Make Light) represents our philosophy:

- Security should **illuminate** and clarify, not obscure
- Like light, good security should be **clear and transparent**
- Trust is built in the **light**, not in the shadows

---

**T3mY2HiFT2YnC** - Time To Shift To Your New Clear Security Framework