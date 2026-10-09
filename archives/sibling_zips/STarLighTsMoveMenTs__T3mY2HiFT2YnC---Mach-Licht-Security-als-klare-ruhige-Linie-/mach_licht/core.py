"""
Core Security Context
=====================

Provides the foundational security context that embodies trust and clarity.
"""

from typing import Dict, Any, Optional
import logging
from datetime import datetime


class SecurityContext:
    """
    A clear, calm security context that manages security state.
    
    This context provides a trustworthy foundation for all security operations,
    maintaining a clear line of security throughout the application.
    """
    
    def __init__(self, app_name: str, config: Optional[Dict[str, Any]] = None):
        """
        Initialize a security context.
        
        Args:
            app_name: Name of the application
            config: Optional configuration dictionary
        """
        self.app_name = app_name
        self.config = config or {}
        self.created_at = datetime.utcnow()
        self._security_level = self.config.get("security_level", "standard")
        self._logger = self._setup_logger()
        
        self._logger.info(f"Security context initialized for '{app_name}'")
    
    def _setup_logger(self) -> logging.Logger:
        """Setup a clear logging system."""
        logger = logging.getLogger(f"mach_licht.{self.app_name}")
        if not logger.handlers:
            handler = logging.StreamHandler()
            formatter = logging.Formatter(
                '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
            )
            handler.setFormatter(formatter)
            logger.addHandler(handler)
            logger.setLevel(
                getattr(logging, self.config.get("log_level", "INFO").upper())
            )
        return logger
    
    @property
    def security_level(self) -> str:
        """Get the current security level."""
        return self._security_level
    
    def set_security_level(self, level: str) -> None:
        """
        Set the security level.
        
        Args:
            level: One of 'minimal', 'standard', 'high', 'maximum'
        """
        valid_levels = ['minimal', 'standard', 'high', 'maximum']
        if level not in valid_levels:
            raise ValueError(
                f"Invalid security level: {level}. Must be one of {valid_levels}"
            )
        self._security_level = level
        self._logger.info(f"Security level changed to '{level}'")
    
    def validate(self) -> bool:
        """
        Validate the security context.
        
        Returns:
            True if context is valid and trustworthy
        """
        if not self.app_name:
            self._logger.error("Security context validation failed: no app_name")
            return False
        
        self._logger.debug("Security context validation successful")
        return True
    
    def log_security_event(self, event_type: str, details: str) -> None:
        """
        Log a security event with clarity.
        
        Args:
            event_type: Type of security event
            details: Event details
        """
        self._logger.info(f"SECURITY EVENT [{event_type}]: {details}")
    
    def __repr__(self) -> str:
        return f"SecurityContext(app='{self.app_name}', level='{self._security_level}')"
