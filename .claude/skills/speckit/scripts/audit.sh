#!/usr/bin/env bash
# Speckit Audit Script — Verifies spec ↔ code coverage
# Run from project root: bash .claude/skills/speckit/scripts/audit.sh

set -euo pipefail

SPEC_DIR=".claude/skills/speckit/references/specs"
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BOLD='\033[1m'
NC='\033[0m'

specified_and_found=0
specified_but_missing=0
unspecified_files=0
total_specified=0

missing_files=()
unspecified=()

# Extract file paths from spec markdown: matches "- `some/path.ext`" patterns
extract_files() {
    sed -n 's/^- `\([^`]*\.[a-z]*\)`.*/\1/p' "$1"
}

echo ""
echo -e "${BOLD}=== Speckit Coverage Audit ===${NC}"
echo ""

# --- Phase 1: Check that all files referenced in specs exist ---
echo -e "${BOLD}Phase 1: Checking spec → code coverage${NC}"
echo ""

for spec_file in "$SPEC_DIR"/*.md; do
    spec_name=$(basename "$spec_file" .md)
    files=$(extract_files "$spec_file")

    if [ -z "$files" ]; then
        echo -e "  ${YELLOW}[$spec_name]${NC} No implementation files referenced"
        continue
    fi

    spec_ok=true
    while IFS= read -r file; do
        total_specified=$((total_specified + 1))
        if [ -f "$file" ]; then
            specified_and_found=$((specified_and_found + 1))
        else
            specified_but_missing=$((specified_but_missing + 1))
            missing_files+=("$spec_name: $file")
            spec_ok=false
        fi
    done <<< "$files"

    if $spec_ok; then
        echo -e "  ${GREEN}✓${NC} [$spec_name] All referenced files exist"
    else
        echo -e "  ${RED}✗${NC} [$spec_name] Some referenced files missing"
    fi
done

echo ""

# --- Phase 2: Check that key implementation files appear in specs ---
echo -e "${BOLD}Phase 2: Checking code → spec coverage${NC}"
echo ""

# Collect all files referenced across all specs into a temp file
all_specified_tmp=$(mktemp)
trap "rm -f $all_specified_tmp" EXIT
for spec_file in "$SPEC_DIR"/*.md; do
    extract_files "$spec_file"
done | sort -u > "$all_specified_tmp"

# Define key implementation directories to check
check_dirs=(
    "apps/api/src"
    "apps/web/src"
    "packages/database/src"
    "packages/database/prisma"
    "packages/shared-types/src"
)

for dir in "${check_dirs[@]}"; do
    if [ ! -d "$dir" ]; then
        continue
    fi

    while IFS= read -r impl_file; do
        # Skip declaration files
        [[ "$impl_file" == *.d.ts ]] && continue

        if grep -qF "$impl_file" "$all_specified_tmp"; then
            : # File is specified
        else
            unspecified_files=$((unspecified_files + 1))
            unspecified+=("$impl_file")
        fi
    done < <(find "$dir" -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.prisma" -o -name "*.css" \) | sed 's|^\./||' | sort)
done

# Also check root config files and other key files
config_files=(
    "package.json"
    "pnpm-workspace.yaml"
    "turbo.json"
    ".npmrc"
    ".env.example"
    ".gitignore"
    ".vercelignore"
    "apps/api/package.json"
    "apps/api/tsconfig.json"
    "apps/api/tsconfig.build.json"
    "apps/api/nest-cli.json"
    "apps/api/vercel.json"
    "apps/api/api/index.ts"
    "apps/web/package.json"
    "apps/web/tsconfig.json"
    "apps/web/next.config.ts"
    "apps/web/tailwind.config.ts"
    "apps/web/postcss.config.mjs"
    "apps/web/vercel.json"
    "packages/database/package.json"
    "packages/database/tsconfig.json"
    "packages/shared-types/package.json"
    "packages/shared-types/tsconfig.json"
    "packages/eslint-config/package.json"
    "packages/eslint-config/base.js"
    "packages/eslint-config/nestjs.js"
    "packages/eslint-config/nextjs.js"
    "packages/tsconfig/package.json"
    "packages/tsconfig/base.json"
    "packages/tsconfig/nestjs.json"
    "packages/tsconfig/nextjs.json"
)

for cfg in "${config_files[@]}"; do
    if [ -f "$cfg" ]; then
        if ! grep -qF "$cfg" "$all_specified_tmp"; then
            unspecified_files=$((unspecified_files + 1))
            unspecified+=("$cfg")
        fi
    fi
done

if [ ${#unspecified[@]} -eq 0 ]; then
    echo -e "  ${GREEN}✓${NC} All key implementation files are referenced in specs"
else
    echo -e "  ${YELLOW}!${NC} ${#unspecified[@]} implementation file(s) not referenced in any spec:"
    for f in "${unspecified[@]}"; do
        echo -e "    ${YELLOW}-${NC} $f"
    done
fi

echo ""

# --- Summary ---
echo -e "${BOLD}=== Summary ===${NC}"
echo ""
echo -e "  Spec files:                $(ls "$SPEC_DIR"/*.md 2>/dev/null | wc -l | tr -d ' ')"
echo -e "  Specified + found:         ${GREEN}${specified_and_found}${NC}"
echo -e "  Specified but missing:     ${RED}${specified_but_missing}${NC}"
echo -e "  Unspecified impl files:    ${YELLOW}${unspecified_files}${NC}"
echo ""

if [ $specified_but_missing -gt 0 ]; then
    echo -e "${RED}Missing files referenced in specs:${NC}"
    for f in "${missing_files[@]}"; do
        echo -e "  ${RED}-${NC} $f"
    done
    echo ""
fi

if [ $specified_but_missing -eq 0 ] && [ $unspecified_files -eq 0 ]; then
    echo -e "${GREEN}${BOLD}✓ Full coverage: all specs map to code and all code is specified.${NC}"
    exit 0
elif [ $specified_but_missing -eq 0 ]; then
    echo -e "${YELLOW}${BOLD}⚠ Specs are accurate but some implementation files are unspecified.${NC}"
    exit 0
else
    echo -e "${RED}${BOLD}✗ Coverage gaps detected. Review missing/unspecified files above.${NC}"
    exit 1
fi
