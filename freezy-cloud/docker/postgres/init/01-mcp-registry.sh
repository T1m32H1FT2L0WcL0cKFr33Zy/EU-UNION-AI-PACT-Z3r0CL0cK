#!/bin/bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Creates the MCPJungle registry database/user alongside artifactkeeper.
# Runs once on first postgres init (docker-entrypoint-initdb.d); env
# substitution works in .sh files (unlike .sql).
set -euo pipefail
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
    CREATE USER mcp_user WITH PASSWORD '${MCP_DB_PASSWORD}';
    CREATE DATABASE mcp_registry OWNER mcp_user;
EOSQL
