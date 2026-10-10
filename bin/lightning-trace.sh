#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Lightning Follow & Spotlight Tracer für Terminal Output

echo -e "\033[1;36m🌩️  INSPECTING CODE WITH LIGHTNING SPOTLIGHT TRACER...\033[0m"

# Git Diff mit farbigem Leuchtkegel-Highlight durch 'awk' schleifen
git diff HEAD~1 | awk '
  /^\+/ {
    # Grün leuchtendes Plus mit Blitz für neuen/validierten Code
    print "\033[1;33m⚡ \033[1;37;42m " $0 " \033[0m"
    next
  }
  /^\-/ {
    # Rotes Highlight für entfernten Code
    print "\033[1;31m🌩️ \033[1;37;41m " $0 " \033[0m"
    next
  }
  {
    # Standard-Code im abgedunkelten Kegel-Schatten
    print "\033[0;36m│\033[0m " $0
  }
'
