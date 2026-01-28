#!/bin/bash

# League Standings - Restore Backup Script
# هذا السكريبت يقوم باستعادة الملفات الأصلية من النسخ الاحتياطية

echo "♻️  بدء استعادة النسخ الاحتياطية..."
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Define file paths
AUTH_CONTEXT_ORIGINAL="${SCRIPT_DIR}/client/src/contexts/AuthContext.tsx"
AUTH_CONTEXT_BACKUP="${SCRIPT_DIR}/client/src/contexts/AuthContext.tsx.backup"

AUTH_PAGE_ORIGINAL="${SCRIPT_DIR}/client/src/pages/Auth.tsx"
AUTH_PAGE_BACKUP="${SCRIPT_DIR}/client/src/pages/Auth.tsx.backup"

# Check if backups exist
if [ ! -f "$AUTH_CONTEXT_BACKUP" ]; then
    echo -e "${RED}❌ النسخة الاحتياطية من AuthContext.tsx غير موجودة${NC}"
    exit 1
fi

if [ ! -f "$AUTH_PAGE_BACKUP" ]; then
    echo -e "${RED}❌ النسخة الاحتياطية من Auth.tsx غير موجودة${NC}"
    exit 1
fi

# Restore backups
cp "$AUTH_CONTEXT_BACKUP" "$AUTH_CONTEXT_ORIGINAL"
echo -e "${GREEN}✅ تم استعادة AuthContext.tsx${NC}"

cp "$AUTH_PAGE_BACKUP" "$AUTH_PAGE_ORIGINAL"
echo -e "${GREEN}✅ تم استعادة Auth.tsx${NC}"

echo ""
echo -e "${GREEN}🎉 تم استعادة النسخ الأصلية بنجاح!${NC}"
echo ""
echo -e "${YELLOW}📝 ملاحظة: أعد تشغيل dev server لتطبيق التغييرات${NC}"
