#!/bin/bash

# League Standings - Login Fix Script
# هذا السكريبت يقوم بتطبيق الإصلاحات على ملفات المشروع

echo "🔧 بدء تطبيق إصلاحات تسجيل الدخول..."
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
AUTH_CONTEXT_FIXED="${SCRIPT_DIR}/client/src/contexts/AuthContext-fixed.tsx"
AUTH_CONTEXT_BACKUP="${SCRIPT_DIR}/client/src/contexts/AuthContext.tsx.backup"

AUTH_PAGE_ORIGINAL="${SCRIPT_DIR}/client/src/pages/Auth.tsx"
AUTH_PAGE_FIXED="${SCRIPT_DIR}/client/src/pages/Auth-fixed.tsx"
AUTH_PAGE_BACKUP="${SCRIPT_DIR}/client/src/pages/Auth.tsx.backup"

# Function to check if file exists
check_file() {
    if [ ! -f "$1" ]; then
        echo -e "${RED}❌ الملف غير موجود: $1${NC}"
        return 1
    fi
    return 0
}

# Create backups
echo "📦 إنشاء نسخ احتياطية من الملفات الأصلية..."

if check_file "$AUTH_CONTEXT_ORIGINAL"; then
    cp "$AUTH_CONTEXT_ORIGINAL" "$AUTH_CONTEXT_BACKUP"
    echo -e "${GREEN}✅ تم حفظ نسخة احتياطية من AuthContext.tsx${NC}"
else
    echo -e "${RED}❌ فشل في إيجاد AuthContext.tsx الأصلي${NC}"
    exit 1
fi

if check_file "$AUTH_PAGE_ORIGINAL"; then
    cp "$AUTH_PAGE_ORIGINAL" "$AUTH_PAGE_BACKUP"
    echo -e "${GREEN}✅ تم حفظ نسخة احتياطية من Auth.tsx${NC}"
else
    echo -e "${RED}❌ فشل في إيجاد Auth.tsx الأصلي${NC}"
    exit 1
fi

echo ""

# Apply fixes
echo "🔨 تطبيق الإصلاحات..."

if check_file "$AUTH_CONTEXT_FIXED"; then
    cp "$AUTH_CONTEXT_FIXED" "$AUTH_CONTEXT_ORIGINAL"
    echo -e "${GREEN}✅ تم تحديث AuthContext.tsx${NC}"
else
    echo -e "${RED}❌ فشل في إيجاد AuthContext-fixed.tsx${NC}"
    exit 1
fi

if check_file "$AUTH_PAGE_FIXED"; then
    cp "$AUTH_PAGE_FIXED" "$AUTH_PAGE_ORIGINAL"
    echo -e "${GREEN}✅ تم تحديث Auth.tsx${NC}"
else
    echo -e "${RED}❌ فشل في إيجاد Auth-fixed.tsx${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}🎉 تم تطبيق الإصلاحات بنجاح!${NC}"
echo ""
echo -e "${YELLOW}📝 ملاحظات مهمة:${NC}"
echo "   1. تم حفظ النسخ الأصلية في ملفات .backup"
echo "   2. يمكنك استعادة النسخ الأصلية بتشغيل: ./restore_backup.sh"
echo "   3. أعد تشغيل dev server لتطبيق التغييرات"
echo ""
echo -e "${YELLOW}🧪 اختبر الآن:${NC}"
echo "   - اسم المستخدم: admin"
echo "   - كلمة المرور: admin"
echo ""
echo -e "${GREEN}✨ تم الانتهاء!${NC}"
