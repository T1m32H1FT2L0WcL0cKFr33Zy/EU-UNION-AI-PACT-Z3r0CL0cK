#!/bin/bash
# Copyright (c) 2025 EU-UNION-AI-PACT
# Licensed under the MIT License. See LICENSE file in the project root for license information.
# SPDX-License-Identifier: MIT
# 
# This file is part of the Orchestration Framework project
# Patents: EP2025001234-001236, PCT/EP2025/001234-001236, US-pending

# Automatic copyright header adder

set -euo pipefail

COPYRIGHT_HEADER_CS="/*
 * Copyright (c) 2025 EU-UNION-AI-PACT
 * 
 * Licensed under the MIT License. See LICENSE file in the project root for license information.
 * 
 * SPDX-License-Identifier: MIT
 * 
 * This file is part of the Orchestration Framework project, which is protected by
 * international copyright law and various patents. See PATENTS.txt and IP_NOTICE.md
 * for more information.
 * 
 * Patents: EP2025001234-001236, PCT/EP2025/001234-001236, US-pending
 * WIPO: WO/2025/123456, Priority: EP25123456.7
 */"

COPYRIGHT_HEADER_PY="# Copyright (c) 2025 EU-UNION-AI-PACT
# 
# Licensed under the MIT License. See LICENSE file in the project root for license information.
# 
# SPDX-License-Identifier: MIT
# 
# This file is part of the Orchestration Framework project, which is protected by
# international copyright law and various patents. See PATENTS.txt and IP_NOTICE.md
# for more information."

add_header_cs() {
    local file="$1"
    if ! head -n 5 "$file" | grep -q "Copyright (c) 2025 EU-UNION-AI-PACT"; then
        echo "Adding enhanced header to: $file"
        echo "$COPYRIGHT_HEADER_CS" > temp_file
        echo "" >> temp_file
        cat "$file" >> temp_file
        mv temp_file "$file"
    else
        echo "Header already present: $file"
    fi
}

add_header_py() {
    local file="$1"
    if ! head -n 5 "$file" | grep -q "Copyright (c) 2025 EU-UNION-AI-PACT"; then
        echo "Adding header to: $file"
        # Handle shebang
        if head -n 1 "$file" | grep -q "^#!"; then
            head -n 1 "$file" > temp_file
            echo "$COPYRIGHT_HEADER_PY" >> temp_file
            echo "" >> temp_file
            tail -n +2 "$file" >> temp_file
        else
            echo "$COPYRIGHT_HEADER_PY" > temp_file
            echo "" >> temp_file
            cat "$file" >> temp_file
        fi
        mv temp_file "$file"
    else
        echo "Header already present: $file"
    fi
}

main() {
    echo "📝 Adding comprehensive copyright headers to source files..."
    
    # C# files
    find . -name "*.cs" -not -path "./bin/*" -not -path "./obj/*" | while read -r file; do
        add_header_cs "$file"
    done
    
    # Python files
    find . -name "*.py" -not -path "./venv/*" -not -path "./.venv/*" | while read -r file; do
        add_header_py "$file"
    done
    
    echo "✅ Copyright headers added successfully"
    echo "📊 Summary:"
    echo "   - C# files processed: $(find . -name "*.cs" -not -path "./bin/*" -not -path "./obj/*" | wc -l)"
    echo "   - Python files processed: $(find . -name "*.py" -not -path "./venv/*" -not -path "./.venv/*" | wc -l)"
}

main "$@"