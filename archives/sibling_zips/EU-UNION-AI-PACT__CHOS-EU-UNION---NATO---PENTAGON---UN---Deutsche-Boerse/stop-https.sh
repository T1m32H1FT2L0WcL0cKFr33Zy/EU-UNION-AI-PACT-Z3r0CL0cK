#!/bin/bash
# HCOS Portal - Stop Script

echo "Stopping HCOS Portal..."

# Kill processes
pkill -f "vite" 2>/dev/null
pkill -f "ts-node.*server" 2>/dev/null

# Remove PID files
rm -f /tmp/hcos-*.pid

echo "✅ Services stopped"
