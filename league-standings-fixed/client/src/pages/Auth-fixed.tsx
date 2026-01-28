import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { soundEffects } from '@/lib/soundEffects';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';

export default function Auth() {
  const { login, register, error: authError } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Sync with auth context error
  useEffect(() => {
    if (authError) {
      setError(authError);
      soundEffects.playError();
    }
  }, [authError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!username.trim() || !password.trim()) {
        soundEffects.playError();
        setError('الرجاء ملء جميع الحقول');
        setIsLoading(false);
        return;
      }

      // Add minimum length validation
      if (username.trim().length < 3) {
        soundEffects.playError();
        setError('اسم المستخدم يجب أن يكون 3 أحرف على الأقل');
        setIsLoading(false);
        return;
      }

      if (password.length < 3) {
        soundEffects.playError();
        setError('كلمة المرور يجب أن تكون 3 أحرف على الأقل');
        setIsLoading(false);
        return;
      }

      if (isLogin) {
        console.log('Attempting login for:', username);
        const success = login(username, password);
        
        if (success) {
          soundEffects.playSuccess();
          console.log('Login successful');
          // Clear form
          setUsername('');
          setPassword('');
        } else {
          soundEffects.playError();
          setError('اسم المستخدم أو كلمة المرور غير صحيحة');
          console.log('Login failed');
        }
      } else {
        console.log('Attempting registration for:', username);
        const success = register(username, password, 'viewer');
        
        if (success) {
          soundEffects.playSuccess();
          console.log('Registration successful');
          // Clear form
          setUsername('');
          setPassword('');
        } else {
          soundEffects.playError();
          setError('اسم المستخدم موجود بالفعل');
          console.log('Registration failed');
        }
      }
    } catch (err) {
      console.error('Unexpected error in handleSubmit:', err);
      soundEffects.playError();
      setError('حدث خطأ غير متوقع. الرجاء المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-4 px-2">
      <div className="w-full max-w-md">
        <div className="glass-card relative overflow-hidden p-6 md:p-8">
          <h1 className="text-3xl md:text-4xl font-black text-center mb-6 md:mb-8 bg-gradient-to-r from-white via-white/80 to-white/60 bg-clip-text text-transparent flex items-center justify-center gap-2">
            <span className="text-2xl md:text-3xl">🏆</span>
            <span>AL duo</span>
          </h1>

          <div className="flex gap-2 mb-6 md:mb-8">
            <Button
              onClick={() => {
                setIsLogin(true);
                setError('');
                soundEffects.playClick();
              }}
              disabled={isLoading}
              className={`flex-1 py-2 md:py-3 rounded-lg transition-all font-semibold flex items-center justify-center gap-2 ${
                isLogin
                  ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:shadow-lg hover:shadow-purple-500/50'
                  : 'bg-white/10 text-white/60 hover:bg-white/20'
              }`}
            >
              <LogIn size={16} />
              دخول
            </Button>
            <Button
              onClick={() => {
                setIsLogin(false);
                setError('');
                soundEffects.playClick();
              }}
              disabled={isLoading}
              className={`flex-1 py-2 md:py-3 rounded-lg transition-all font-semibold flex items-center justify-center gap-2 ${
                !isLogin
                  ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:shadow-lg hover:shadow-purple-500/50'
                  : 'bg-white/10 text-white/60 hover:bg-white/20'
              }`}
            >
              <UserPlus size={16} />
              تسجيل
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white/80 text-sm md:text-base mb-2 font-semibold">
                اسم المستخدم
              </label>
              <Input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError(''); // Clear error on input
                }}
                placeholder="أدخل اسم المستخدم"
                disabled={isLoading}
                className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/40 rounded-lg text-sm md:text-base py-2 md:py-3 px-3 md:px-4 disabled:opacity-50"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-white/80 text-sm md:text-base mb-2 font-semibold">
                كلمة المرور
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(''); // Clear error on input
                }}
                placeholder="أدخل كلمة المرور"
                disabled={isLoading}
                className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/40 rounded-lg text-sm md:text-base py-2 md:py-3 px-3 md:px-4 disabled:opacity-50"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
            </div>

            {error && (
              <div className="p-3 md:p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-xs md:text-sm flex items-center gap-2">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-semibold px-6 md:px-8 py-2 md:py-3 rounded-lg transition-all hover:shadow-lg hover:shadow-purple-500/50 text-sm md:text-base active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                  جاري المعالجة...
                </span>
              ) : (
                isLogin ? 'دخول' : 'تسجيل'
              )}
            </Button>
          </form>

          <div className="mt-6 md:mt-8 p-3 md:p-4 bg-white/5 border border-white/10 rounded-lg">
            <p className="text-white/60 text-xs md:text-sm mb-2">
              {isLogin ? 'حسابات تجريبية:' : 'الأدوار المتاحة:'}
            </p>
            <div className="space-y-1 text-white/50 text-xs md:text-sm">
              {isLogin ? (
                <>
                  <p>👤 admin / admin (مدير)</p>
                  <p>✏️ editor / editor (محرر)</p>
                  <p>👁️ viewer / viewer (مشاهد)</p>
                  <p>🔑 ZIAD / MBedoM99 (مدير الرتب)</p>
                </>
              ) : (
                <>
                  <p>👁️ مشاهد: عرض فقط</p>
                  <p>✏️ محرر: تعديل النقاط</p>
                  <p>👤 مدير: كل الصلاحيات</p>
                  <p className="text-yellow-400 mt-2">📌 الحسابات الجديدة تبدأ برتبة مشاهد</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
