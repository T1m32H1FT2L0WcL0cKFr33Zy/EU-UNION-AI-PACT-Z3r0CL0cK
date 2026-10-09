#!/usr/bin/env python3
"""
Mach Licht Security Framework - Basic Example
==============================================

This example demonstrates the clear, calm security approach.
"""

from mach_licht import SecurityContext, Authenticator, SecureEncryption, SessionManager


def main():
    """Demonstrate the Mach Licht security framework."""
    
    print("=" * 60)
    print("Mach Licht Security Framework")
    print("Security als klare, ruhige Linie")
    print("=" * 60)
    print()
    
    # 1. Create a security context
    print("1. Creating Security Context...")
    ctx = SecurityContext("example_app", {
        "security_level": "high",
        "log_level": "INFO"
    })
    print(f"   {ctx}")
    print()
    
    # 2. Set up authentication
    print("2. Setting up Authentication...")
    auth = Authenticator(context=ctx)
    
    # Register users
    auth.register_user("alice", "secure_password_123", {
        "email": "alice@example.com",
        "role": "admin"
    })
    auth.register_user("bob", "another_password_456", {
        "email": "bob@example.com",
        "role": "user"
    })
    print(f"   {auth}")
    print()
    
    # 3. Authenticate a user
    print("3. Authenticating user 'alice'...")
    token = auth.authenticate("alice", "secure_password_123")
    if token:
        print(f"   ✓ Authentication successful!")
        print(f"   Token: {token[:20]}...")
    else:
        print("   ✗ Authentication failed!")
    print()
    
    # 4. Verify token
    print("4. Verifying token...")
    username = auth.verify_token(token)
    if username:
        print(f"   ✓ Token valid for user: {username}")
    print()
    
    # 5. Set up encryption
    print("5. Setting up Encryption...")
    enc = SecureEncryption.from_password("master_password", context=ctx)
    
    # Encrypt sensitive data
    sensitive_data = "This is secret information 🔒"
    encrypted = enc.encrypt(sensitive_data)
    print(f"   Original:  {sensitive_data}")
    print(f"   Encrypted: {encrypted[:50]}...")
    
    # Decrypt data
    decrypted = enc.decrypt(encrypted)
    print(f"   Decrypted: {decrypted}")
    print()
    
    # 6. Set up session management
    print("6. Setting up Session Management...")
    sm = SessionManager(context=ctx, session_timeout=3600)
    
    # Create a session
    session_id = sm.create_session("alice", {
        "ip_address": "192.168.1.100",
        "user_agent": "Example Browser 1.0"
    })
    print(f"   Session created: {session_id[:20]}...")
    
    # Store data in session
    sm.set_session_data(session_id, "preferences", {
        "theme": "dark",
        "language": "de"
    })
    
    # Retrieve session data
    preferences = sm.get_session_data(session_id, "preferences")
    print(f"   Session data: {preferences}")
    print()
    
    # 7. Demonstrate clear security event logging
    print("7. Security Events:")
    ctx.log_security_event("DEMO_COMPLETE", "All security features demonstrated")
    print()
    
    # 8. Clean up
    print("8. Cleanup...")
    sm.destroy_session(session_id)
    auth.revoke_token(token)
    print("   ✓ Session destroyed")
    print("   ✓ Token revoked")
    print()
    
    print("=" * 60)
    print("Demo completed successfully!")
    print("The framework provides clear, calm security.")
    print("=" * 60)


if __name__ == "__main__":
    main()
