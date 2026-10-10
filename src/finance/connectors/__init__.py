# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Finance connector package.

The public framework is re-exported here for backwards-compatible imports.
"""

from .system_connectors import (
    BaseConnector,
    ConnectorRegistry,
    ConnectorResult,
    ConnectorStatus,
    MockAuditConnector,
    MockBankConnector,
    MockComplianceConnector,
    MockExchangeConnector,
    MockIdentityConnector,
    get_default_registry,
)

__all__ = [
    "BaseConnector",
    "ConnectorResult",
    "ConnectorStatus",
    "ConnectorRegistry",
    "MockAuditConnector",
    "MockBankConnector",
    "MockComplianceConnector",
    "MockExchangeConnector",
    "MockIdentityConnector",
    "get_default_registry",
]
