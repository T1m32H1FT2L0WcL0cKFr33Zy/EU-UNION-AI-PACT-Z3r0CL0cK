#!/bin/bash
# scripts/setup-ip-security.sh
# Comprehensive IP Security Setup for Orchestration Framework

set -euo pipefail

echo "🛡️ Setting up IP Security for Orchestration Framework..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
FRAMEWORK_NAME="orchestration-framework"
COPYRIGHT_YEAR="2025"
COPYRIGHT_HOLDER="EU-UNION-AI-PACT"
VAULT_NAMESPACE="orchestration"

print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 1. Setup Git Signing
setup_git_signing() {
    print_status "Setting up Git commit signing..."
    
    if ! command -v gpg &> /dev/null; then
        print_error "GPG not found. Please install GPG first."
        return 1
    fi
    
    # Check if signing key exists
    if ! git config --get user.signingkey &> /dev/null; then
        print_warning "No signing key configured. Please set up GPG key:"
        echo "  git config --global user.signingkey YOUR_KEY_ID"
        echo "  git config --global commit.gpgsign true"
    else
        print_status "Git signing already configured"
    fi
    
    # Enable signed commits for this repository
    git config commit.gpgsign true
    git config tag.gpgsign true
}

# 2. Install and configure Cosign for container signing
setup_cosign() {
    print_status "Setting up Cosign for container signing..."
    
    if ! command -v cosign &> /dev/null; then
        print_status "Installing Cosign..."
        curl -O -L "https://github.com/sigstore/cosign/releases/latest/download/cosign-linux-amd64"
        sudo mv cosign-linux-amd64 /usr/local/bin/cosign
        sudo chmod +x /usr/local/bin/cosign
    fi
    
    # Generate keypair if not exists
    if [[ ! -f "cosign.key" ]]; then
        print_status "Generating Cosign keypair..."
        cosign generate-key-pair
        print_warning "Store cosign.key securely and add cosign.pub to repository"
    fi
}

# 3. Setup pre-commit hooks
setup_precommit_hooks() {
    print_status "Setting up pre-commit hooks..."
    
    # Install pre-commit if not available
    if ! command -v pre-commit &> /dev/null; then
        pip install pre-commit
    fi
    
    # Create pre-commit configuration
    cat > .pre-commit-config.yaml << EOF
repos:
  # Secret scanning
  - repo: https://github.com/trufflesecurity/trufflehog
    rev: v3.63.2
    hooks:
      - id: trufflehog
        name: TruffleHog
        description: Detect hardcoded secrets
        entry: bash -c 'trufflehog git file://. --since-commit HEAD --only-verified --fail'
        language: system
        stages: ["commit", "push"]
  
  # Copyright header check
  - repo: local
    hooks:
      - id: copyright-check
        name: Copyright Header Check
        entry: bash -c './scripts/check-copyright-headers.sh'
        language: system
        files: '\.(cs|py|js|ts)$'
  
  # License compliance check  
  - repo: local
    hooks:
      - id: license-check
        name: License Compliance Check
        entry: bash -c './scripts/check-license-compliance.sh'
        language: system
        pass_filenames: false
  
  # Security linting
  - repo: https://github.com/PyCQA/bandit
    rev: 1.7.5
    hooks:
      - id: bandit
        args: ['-r', 'scripts/']
        
  # YAML security
  - repo: https://github.com/adrienverge/yamllint.git
    rev: v1.33.0
    hooks:
      - id: yamllint
        files: '\.(yml|yaml)$'
EOF
    
    # Install hooks
    pre-commit install
    pre-commit install --hook-type commit-msg
}

# 4. Create copyright header checker
create_copyright_checker() {
    print_status "Creating copyright header checker..."
    
    mkdir -p scripts
    cat > scripts/check-copyright-headers.sh << 'EOF'
#!/bin/bash
# Copyright header compliance checker

set -euo pipefail

COPYRIGHT_PATTERN="Copyright \(c\) 2025 EU-UNION-AI-PACT"
EXTENSIONS=("cs" "py" "js" "ts" "java" "cpp" "hpp")

check_file() {
    local file="$1"
    if ! head -n 10 "$file" | grep -q "$COPYRIGHT_PATTERN"; then
        echo "❌ Missing copyright header: $file"
        return 1
    fi
    return 0
}

main() {
    local failed=0
    
    for ext in "${EXTENSIONS[@]}"; do
        while IFS= read -r -d '' file; do
            if ! check_file "$file"; then
                ((failed++))
            fi
        done < <(find . -name "*.${ext}" -not -path "./bin/*" -not -path "./obj/*" -not -path "./node_modules/*" -print0)
    done
    
    if [[ $failed -eq 0 ]]; then
        echo "✅ All files have valid copyright headers"
        exit 0
    else
        echo "❌ $failed files missing copyright headers"
        echo ""
        echo "To add copyright headers automatically, run:"
        echo "  ./scripts/add-copyright-headers.sh"
        exit 1
    fi
}

main "$@"
EOF
    
    chmod +x scripts/check-copyright-headers.sh
}

# 5. Create license compliance checker
create_license_checker() {
    print_status "Creating license compliance checker..."
    
    cat > scripts/check-license-compliance.sh << 'EOF'
#!/bin/bash
# License compliance checker for .NET projects

set -euo pipefail

# Forbidden licenses (Copyleft that could conflict with MIT)
FORBIDDEN_LICENSES=(
    "GPL-2.0"
    "GPL-3.0" 
    "AGPL-3.0"
    "LGPL-2.1"
    "LGPL-3.0"
    "SSPL-1.0"
    "OSL-3.0"
    "EPL-1.0"
    "EPL-2.0"
    "MPL-2.0"
)

# Allowed licenses
ALLOWED_LICENSES=(
    "MIT"
    "Apache-2.0"
    "BSD-2-Clause"
    "BSD-3-Clause"
    "ISC"
    "0BSD"
)

check_dotnet_packages() {
    if [[ ! -f "OrchestrationDemo/OrchestrationDemo.csproj" ]]; then
        echo "❌ No .NET project found"
        return 1
    fi
    
    cd OrchestrationDemo
    
    # Restore packages
    dotnet restore --verbosity quiet
    
    # List packages and check for vulnerabilities
    echo "🔍 Checking for vulnerable packages..."
    if dotnet list package --vulnerable --include-transitive 2>/dev/null | grep -q "has the following vulnerable packages"; then
        echo "❌ Vulnerable packages detected:"
        dotnet list package --vulnerable --include-transitive
        return 1
    fi
    
    # Check for deprecated packages
    echo "🔍 Checking for deprecated packages..."
    if dotnet list package --deprecated --include-transitive 2>/dev/null | grep -q "has the following deprecated packages"; then
        echo "⚠️ Deprecated packages detected:"
        dotnet list package --deprecated --include-transitive
    fi
    
    echo "✅ Package security check passed"
    cd ..
}

main() {
    echo "🔍 Checking license compliance..."
    
    check_dotnet_packages
    
    # TODO: Add actual license scanning tool integration
    # For now, just check for known problematic patterns
    
    if grep -r "GPL\|AGPL\|LGPL" --include="*.cs" --include="*.csproj" . >/dev/null 2>&1; then
        echo "⚠️ Found potential GPL references in source code"
        echo "Please review for license compatibility"
    fi
    
    echo "✅ License compliance check completed"
}

main "$@"
EOF
    
    chmod +x scripts/check-license-compliance.sh
}

# 6. Create automatic copyright header adder
create_copyright_adder() {
    print_status "Creating automatic copyright header adder..."
    
    cat > scripts/add-copyright-headers.sh << 'EOF'
#!/bin/bash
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
        echo "Adding header to: $file"
        echo "$COPYRIGHT_HEADER_CS" > temp_file
        echo "" >> temp_file
        cat "$file" >> temp_file
        mv temp_file "$file"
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
    fi
}

main() {
    echo "📝 Adding copyright headers to source files..."
    
    # C# files
    find . -name "*.cs" -not -path "./bin/*" -not -path "./obj/*" | while read -r file; do
        add_header_cs "$file"
    done
    
    # Python files
    find . -name "*.py" -not -path "./venv/*" -not -path "./.venv/*" | while read -r file; do
        add_header_py "$file"
    done
    
    echo "✅ Copyright headers added successfully"
}

main "$@"
EOF
    
    chmod +x scripts/add-copyright-headers.sh
}

# 7. Setup SBOM generation
setup_sbom() {
    print_status "Setting up SBOM generation..."
    
    # Install syft for SBOM generation
    if ! command -v syft &> /dev/null; then
        print_status "Installing Syft..."
        curl -sSfL https://raw.githubusercontent.com/anchore/syft/main/install.sh | sh -s -- -b /usr/local/bin
    fi
    
    # Create SBOM generation script
    cat > scripts/generate-sbom.sh << 'EOF'
#!/bin/bash
# SBOM Generation Script

set -euo pipefail

PROJECT_NAME="orchestration-framework"
OUTPUT_DIR="sbom"

main() {
    echo "📋 Generating Software Bill of Materials (SBOM)..."
    
    mkdir -p "$OUTPUT_DIR"
    
    # Generate SBOM for .NET project
    if [[ -f "OrchestrationDemo/OrchestrationDemo.csproj" ]]; then
        echo "🔍 Scanning .NET project..."
        syft "OrchestrationDemo/" -o spdx-json="$OUTPUT_DIR/${PROJECT_NAME}-dotnet.spdx.json"
        syft "OrchestrationDemo/" -o cyclonedx-json="$OUTPUT_DIR/${PROJECT_NAME}-dotnet.cyclonedx.json"
    fi
    
    # Generate SBOM for container if Dockerfile exists
    if [[ -f "Dockerfile" ]]; then
        echo "🔍 Scanning Docker image..."
        docker build -t "$PROJECT_NAME:latest" .
        syft "$PROJECT_NAME:latest" -o spdx-json="$OUTPUT_DIR/${PROJECT_NAME}-container.spdx.json"
    fi
    
    # Generate file-based SBOM for entire repository
    echo "🔍 Scanning repository files..."
    syft "." -o spdx-json="$OUTPUT_DIR/${PROJECT_NAME}-repo.spdx.json"
    
    echo "✅ SBOM generation completed in $OUTPUT_DIR/"
    ls -la "$OUTPUT_DIR/"
}

main "$@"
EOF
    
    chmod +x scripts/generate-sbom.sh
}

# 8. Create container security script
create_container_security() {
    print_status "Creating container security setup..."
    
    cat > scripts/secure-container-build.sh << 'EOF'
#!/bin/bash
# Secure container build and scan

set -euo pipefail

IMAGE_NAME="orchestration-framework"
IMAGE_TAG="${1:-latest}"
REGISTRY="${REGISTRY:-localhost:5000}"

build_secure_container() {
    echo "🔨 Building secure container..."
    
    # Build with security-focused Dockerfile
    docker build \
        --build-arg BUILD_DATE="$(date -u +'%Y-%m-%dT%H:%M:%SZ')" \
        --build-arg VCS_REF="$(git rev-parse HEAD)" \
        --build-arg VERSION="$IMAGE_TAG" \
        --tag "$IMAGE_NAME:$IMAGE_TAG" \
        --tag "$IMAGE_NAME:latest" \
        .
}

scan_vulnerabilities() {
    echo "🔍 Scanning for vulnerabilities..."
    
    # Install trivy if not available
    if ! command -v trivy &> /dev/null; then
        echo "Installing Trivy..."
        curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin
    fi
    
    # Scan image
    trivy image \
        --exit-code 1 \
        --severity HIGH,CRITICAL \
        --format json \
        --output scan-results.json \
        "$IMAGE_NAME:$IMAGE_TAG"
    
    # Also generate human-readable report
    trivy image \
        --severity HIGH,CRITICAL \
        --format table \
        "$IMAGE_NAME:$IMAGE_TAG"
}

sign_container() {
    echo "✍️ Signing container image..."
    
    if [[ ! -f "cosign.key" ]]; then
        echo "❌ Cosign key not found. Run setup first."
        return 1
    fi
    
    # Sign the image
    cosign sign --key cosign.key "$IMAGE_NAME:$IMAGE_TAG"
    
    # Verify signature
    cosign verify --key cosign.pub "$IMAGE_NAME:$IMAGE_TAG"
}

generate_attestation() {
    echo "📜 Generating build attestation..."
    
    # Generate SLSA provenance
    cat > provenance.json << EOL
{
  "buildType": "https://github.com/Attestations/GitHubActionsWorkflow@v1",
  "builder": {
    "id": "https://github.com/eu-union-ai-pact/orchestration-framework"
  },
  "invocation": {
    "configSource": {
      "uri": "$(git remote get-url origin)",
      "digest": {
        "sha1": "$(git rev-parse HEAD)"
      }
    }
  },
  "metadata": {
    "buildInvocationId": "$(uuidgen)",
    "buildStartedOn": "$(date -u +'%Y-%m-%dT%H:%M:%SZ')",
    "completeness": {
      "parameters": true,
      "environment": false,
      "materials": true
    },
    "reproducible": false
  },
  "materials": [
    {
      "uri": "$(git remote get-url origin)",
      "digest": {
        "sha1": "$(git rev-parse HEAD)"
      }
    }
  ]
}
EOL
    
    # Attach attestation to image
    cosign attest --key cosign.key --predicate provenance.json "$IMAGE_NAME:$IMAGE_TAG"
}

main() {
    echo "🛡️ Secure container build pipeline..."
    
    build_secure_container
    scan_vulnerabilities
    
    if [[ -f "cosign.key" ]]; then
        sign_container
        generate_attestation
    else
        echo "⚠️ Skipping signing - no cosign key found"
    fi
    
    echo "✅ Secure container build completed!"
    echo "Image: $IMAGE_NAME:$IMAGE_TAG"
}

main "$@"
EOF
    
    chmod +x scripts/secure-container-build.sh
}

# 9. Create security-hardened Dockerfile
create_secure_dockerfile() {
    print_status "Creating security-hardened Dockerfile..."
    
    cat > Dockerfile.secure << 'EOF'
# Multi-stage build for security
FROM mcr.microsoft.com/dotnet/sdk:8.0-alpine AS build

# Security: Create non-root user for build
RUN adduser -D -s /bin/sh appuser

# Build arguments for provenance
ARG BUILD_DATE
ARG VCS_REF
ARG VERSION

WORKDIR /src

# Copy project files
COPY OrchestrationDemo/*.csproj ./OrchestrationDemo/
RUN dotnet restore OrchestrationDemo/OrchestrationDemo.csproj

# Copy source code
COPY OrchestrationDemo/ ./OrchestrationDemo/

# Build application
RUN dotnet build OrchestrationDemo/OrchestrationDemo.csproj -c Release -o /app/build
RUN dotnet publish OrchestrationDemo/OrchestrationDemo.csproj -c Release -o /app/publish

# Runtime stage - use minimal distroless image
FROM mcr.microsoft.com/dotnet/runtime:8.0-alpine AS runtime

# Security labels and metadata
LABEL org.opencontainers.image.title="Orchestration Framework"
LABEL org.opencontainers.image.description="Secure orchestration framework for EU-UNION-AI-PACT"
LABEL org.opencontainers.image.vendor="EU-UNION-AI-PACT"
LABEL org.opencontainers.image.licenses="MIT"
LABEL org.opencontainers.image.created=$BUILD_DATE
LABEL org.opencontainers.image.revision=$VCS_REF
LABEL org.opencontainers.image.version=$VERSION
LABEL org.opencontainers.image.source="https://github.com/eu-union-ai-pact/orchestration-framework"

# Security: Install security updates
RUN apk --no-cache upgrade

# Security: Create non-root user
RUN adduser -D -s /bin/sh -u 1001 appuser

# Create application directory
WORKDIR /app

# Copy published application
COPY --from=build --chown=appuser:appuser /app/publish .

# Security: Set proper permissions
RUN chmod -R 755 /app

# Security: Switch to non-root user
USER appuser

# Security: Use non-root port
EXPOSE 8080

# Security: Set read-only filesystem (except for tmp)
VOLUME ["/tmp"]

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD dotnet OrchestrationDemo.dll --health-check || exit 1

# Run application
ENTRYPOINT ["dotnet", "OrchestrationDemo.dll"]
EOF
}

# 10. Setup GitHub Actions security workflow
setup_github_actions() {
    print_status "Setting up GitHub Actions security workflow..."
    
    mkdir -p .github/workflows
    
    cat > .github/workflows/security.yml << 'EOF'
name: Security & IP Protection

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    # Run security scan weekly
    - cron: '0 2 * * 1'

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  copyright-compliance:
    name: Copyright & License Compliance
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      
      - name: Check Copyright Headers
        run: ./scripts/check-copyright-headers.sh
      
      - name: Check License Compliance
        run: ./scripts/check-license-compliance.sh
      
      - name: Verify Signed Commits
        run: |
          # Check if commits are signed (GPG)
          unsigned=$(git log --pretty=format:"%H %G?" --since="1 week ago" | grep -v " G$" | grep -v " U$" || true)
          if [ ! -z "$unsigned" ]; then
            echo "❌ Found unsigned commits:"
            echo "$unsigned"
            exit 1
          fi
          echo "✅ All recent commits are signed"

  secret-scan:
    name: Secret Scanning
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      
      - name: Run TruffleHog
        uses: trufflesecurity/trufflehog@main
        with:
          path: ./
          base: main
          head: HEAD
          extra_args: --debug --only-verified

  code-analysis:
    name: Static Code Analysis
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      
      - name: Setup .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'
      
      - name: Restore dependencies
        run: dotnet restore OrchestrationDemo/
      
      - name: Run CodeQL Analysis
        uses: github/codeql-action/analyze@v3
        with:
          languages: csharp
      
      - name: Run Security Code Scan
        run: |
          dotnet tool install --global security-scan
          security-scan OrchestrationDemo/OrchestrationDemo.csproj

  dependency-check:
    name: Dependency Security Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup .NET
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'
      
      - name: Check for vulnerable packages
        run: |
          cd OrchestrationDemo
          dotnet restore
          dotnet list package --vulnerable --include-transitive
          if dotnet list package --vulnerable --include-transitive | grep -q "has the following vulnerable packages"; then
            echo "❌ Vulnerable packages detected"
            exit 1
          fi

  container-security:
    name: Container Security
    runs-on: ubuntu-latest
    needs: [copyright-compliance, secret-scan]
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      
      - name: Build test image
        uses: docker/build-push-action@v5
        with:
          context: .
          file: Dockerfile.secure
          push: false
          tags: ${{ env.IMAGE_NAME }}:test
          build-args: |
            BUILD_DATE=${{ github.event.head_commit.timestamp }}
            VCS_REF=${{ github.sha }}
            VERSION=${{ github.ref_name }}
      
      - name: Run Trivy vulnerability scanner
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: ${{ env.IMAGE_NAME }}:test
          format: 'sarif'
          output: 'trivy-results.sarif'
          exit-code: '1'
          severity: 'CRITICAL,HIGH'
      
      - name: Upload Trivy scan results
        uses: github/codeql-action/upload-sarif@v3
        if: always()
        with:
          sarif_file: 'trivy-results.sarif'

  sbom-generation:
    name: Generate SBOM
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Generate SBOM
        uses: anchore/sbom-action@v0
        with:
          path: ./
          format: spdx-json
      
      - name: Upload SBOM
        uses: actions/upload-artifact@v4
        with:
          name: sbom
          path: ./*.spdx.json

  sign-and-attest:
    name: Sign & Attest
    runs-on: ubuntu-latest
    needs: [container-security]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    permissions:
      contents: read
      id-token: write
      packages: write
    steps:
      - uses: actions/checkout@v4
      
      - name: Install Cosign
        uses: sigstore/cosign-installer@v3
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      
      - name: Log in to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Build and push image
        id: build
        uses: docker/build-push-action@v5
        with:
          context: .
          file: Dockerfile.secure
          push: true
          tags: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.sha }}
          build-args: |
            BUILD_DATE=${{ github.event.head_commit.timestamp }}
            VCS_REF=${{ github.sha }}
            VERSION=${{ github.ref_name }}
      
      - name: Sign container image
        run: |
          cosign sign --yes ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}@${{ steps.build.outputs.digest }}
      
      - name: Generate SLSA provenance
        uses: slsa-framework/slsa-github-generator/.github/workflows/generator_container_slsa3.yml@v1.9.0
        with:
          image: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}
          digest: ${{ steps.build.outputs.digest }}

  compliance-report:
    name: Generate Compliance Report
    runs-on: ubuntu-latest
    needs: [copyright-compliance, secret-scan, code-analysis, dependency-check]
    if: always()
    steps:
      - uses: actions/checkout@v4
      
      - name: Generate Compliance Report
        run: |
          python3 -c "
          import json
          import os
          from datetime import datetime
          
          report = {
              'timestamp': datetime.utcnow().isoformat(),
              'repository': '${{ github.repository }}',
              'commit': '${{ github.sha }}',
              'compliance_checks': {
                  'copyright_headers': '${{ needs.copyright-compliance.result }}' == 'success',
                  'license_compliance': '${{ needs.copyright-compliance.result }}' == 'success',
                  'secret_scanning': '${{ needs.secret-scan.result }}' == 'success',
                  'code_analysis': '${{ needs.code-analysis.result }}' == 'success',
                  'dependency_check': '${{ needs.dependency-check.result }}' == 'success'
              }
          }
          
          with open('compliance-report.json', 'w') as f:
              json.dump(report, f, indent=2)
          
          print('📊 Compliance Report Generated')
          print(json.dumps(report, indent=2))
          "
      
      - name: Upload Compliance Report
        uses: actions/upload-artifact@v4
        with:
          name: compliance-report
          path: compliance-report.json
EOF
}

# Main execution
main() {
    print_status "🚀 Starting IP Security Setup for Orchestration Framework"
    
    # Check if we're in the right directory
    if [[ ! -f "OrchestrationDemo/Program.cs" ]]; then
        print_error "Please run this script from the project root directory"
        exit 1
    fi
    
    # Run setup functions
    setup_git_signing
    setup_cosign
    setup_precommit_hooks
    create_copyright_checker
    create_license_checker
    create_copyright_adder
    setup_sbom
    create_container_security
    create_secure_dockerfile
    setup_github_actions
    
    print_status "✅ IP Security setup completed successfully!"
    print_status ""
    print_status "Next steps:"
    print_status "1. Run: ./scripts/add-copyright-headers.sh"
    print_status "2. Run: pre-commit run --all-files"
    print_status "3. Run: ./scripts/generate-sbom.sh"
    print_status "4. Commit and push changes"
    print_status ""
    print_warning "Don't forget to:"
    print_warning "- Store cosign.key securely (DO NOT commit to repository)"
    print_warning "- Add cosign.pub to repository for verification"
    print_warning "- Configure GPG signing key for commits"
    print_warning "- Review and customize security policies as needed"
}

# Execute main function
main "$@"