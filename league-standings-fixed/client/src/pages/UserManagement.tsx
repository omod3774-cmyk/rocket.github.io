import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { soundEffects } from '@/lib/soundEffects';
import { Trash2, Edit2, Save, X, Download } from 'lucide-react';

export default function UserManagement() {
  const { currentUser, getAllUsers, updateUserPermissions, deleteUser, canManageUsers } = useAuth();
  const [users, setUsers] = useState(getAllUsers());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPermissions, setEditPermissions] = useState<any>({});
  const isZIAD = currentUser?.username === 'ZIAD';
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstall(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      soundEffects.playSuccess();
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setCanInstall(false);
      }
    }
  };

  if (!canManageUsers) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔒</div>
          <h2 className="text-white text-xl font-semibold mb-2">لا توجد صلاحيات</h2>
          <p className="text-white/60">أنت لا تملك صلاحية الوصول لهذه الصفحة</p>
        </div>
      </div>
    );
  }

  const handleChangeRole = (userId: string, newRole: string) => {
    const rolePermissions: any = {
      admin: {
        canEditPoints: true,
        canAddPlayers: true,
        canDeletePlayers: true,
        canManageUsers: true,
      },
      editor: {
        canEditPoints: true,
        canAddPlayers: false,
        canDeletePlayers: false,
        canManageUsers: false,
      },
      viewer: {
        canEditPoints: false,
        canAddPlayers: false,
        canDeletePlayers: false,
        canManageUsers: false,
      },
    };

    soundEffects.playSuccess();
    updateUserPermissions(userId, {
      role: newRole as any,
      ...rolePermissions[newRole],
    });
    setUsers(getAllUsers());
  };

  const handleEdit = (user: any) => {
    soundEffects.playEdit();
    setEditingId(user.id);
    setEditPermissions({ ...user });
  };

  const handleSave = (userId: string) => {
    soundEffects.playSuccess();
    updateUserPermissions(userId, editPermissions);
    setUsers(getAllUsers());
    setEditingId(null);
  };

  const handleDelete = (userId: string, username: string) => {
    if (confirm(`هل أنت متأكد من حذف المستخدم ${username}؟`)) {
      soundEffects.playDelete();
      deleteUser(userId);
      setUsers(getAllUsers());
    }
  };

  return (
    <div className="min-h-screen bg-background py-4 md:py-8 px-2 md:px-0">
      {/* Install Button at Top Right */}
      {canInstall && (
        <div className="container max-w-full mb-4 flex justify-end">
          <button
            onClick={handleInstallApp}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-semibold transition-all active:scale-95 whitespace-nowrap"
          >
            <Download size={18} />
            <span className="text-sm md:text-base">تحميل التطبيق</span>
          </button>
        </div>
      )}

      <div className="container max-w-full">
        <div className="glass-card relative overflow-hidden p-4 md:p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6 md:mb-8">
            <span className="text-3xl md:text-4xl">🚀</span>
            <h1 className="text-2xl md:text-4xl font-bold text-white">
              {isZIAD ? '🔑 إدارة الرتب' : 'إدارة المستخدمين'}
            </h1>
          </div>

          {isZIAD && (
            <div className="mb-6 md:mb-8 p-3 md:p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg md:rounded-xl">
              <p className="text-blue-300 text-xs md:text-sm">
                💡 اختر الرتبة من القائمة لكل مستخدم لتعديل صلاحياتهم بسهولة
              </p>
            </div>
          )}

          <div className="space-y-3 md:space-y-4">
            {users.map((user) => {
              const isEditing = editingId === user.id;

              return (
                <div
                  key={user.id}
                  className="bg-white/5 border border-white/10 rounded-lg md:rounded-xl p-3 md:p-5 hover:border-purple-500/30 transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
                    {/* User Info with Rocket League Icon */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xl md:text-2xl">🚀</span>
                        <div>
                          <div className="text-white font-semibold text-sm md:text-lg">
                            {user.username}
                          </div>
                          <div className="text-white/50 text-xs md:text-sm">
                            الدور:{' '}
                            {user.role === 'admin'
                              ? '👑 مدير'
                              : user.role === 'editor'
                              ? '✏️ محرر'
                              : '👁️ مشاهد'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Permissions / Role Selection */}
                    {isZIAD ? (
                      <div className="flex flex-col gap-2 w-full md:w-auto">
                        <select
                          value={user.role}
                          onChange={(e) => handleChangeRole(user.id, e.target.value)}
                          className="bg-white/5 border border-white/10 text-white rounded-lg text-xs md:text-sm py-2 md:py-2 px-3 md:px-3 hover:border-purple-500/50 transition-all"
                        >
                          <option value="viewer" className="bg-slate-900">👁️ مشاهد (عرض فقط)</option>
                          <option value="editor" className="bg-slate-900">✏️ محرر (تعديل النقاط)</option>
                          <option value="admin" className="bg-slate-900">👑 مدير (كل الصلاحيات)</option>
                        </select>
                      </div>
                    ) : isEditing ? (
                      <div className="flex flex-col gap-2 w-full md:w-auto">
                        <label className="flex items-center gap-2 text-white/80 text-xs md:text-sm">
                          <input
                            type="checkbox"
                            checked={editPermissions.canEditPoints}
                            onChange={(e) =>
                              setEditPermissions({
                                ...editPermissions,
                                canEditPoints: e.target.checked,
                              })
                            }
                            className="w-4 h-4"
                          />
                          تعديل النقاط
                        </label>
                        <label className="flex items-center gap-2 text-white/80 text-xs md:text-sm">
                          <input
                            type="checkbox"
                            checked={editPermissions.canAddPlayers}
                            onChange={(e) =>
                              setEditPermissions({
                                ...editPermissions,
                                canAddPlayers: e.target.checked,
                              })
                            }
                            className="w-4 h-4"
                          />
                          إضافة لاعبين
                        </label>
                        <label className="flex items-center gap-2 text-white/80 text-xs md:text-sm">
                          <input
                            type="checkbox"
                            checked={editPermissions.canDeletePlayers}
                            onChange={(e) =>
                              setEditPermissions({
                                ...editPermissions,
                                canDeletePlayers: e.target.checked,
                              })
                            }
                            className="w-4 h-4"
                          />
                          حذف لاعبين
                        </label>
                        <label className="flex items-center gap-2 text-white/80 text-xs md:text-sm">
                          <input
                            type="checkbox"
                            checked={editPermissions.canManageUsers}
                            onChange={(e) =>
                              setEditPermissions({
                                ...editPermissions,
                                canManageUsers: e.target.checked,
                              })
                            }
                            className="w-4 h-4"
                          />
                          إدارة المستخدمين
                        </label>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {user.canEditPoints && (
                          <span className="px-2 md:px-3 py-1 bg-blue-500/20 text-blue-400 rounded text-xs md:text-sm">
                            ✏️ تعديل النقاط
                          </span>
                        )}
                        {user.canAddPlayers && (
                          <span className="px-2 md:px-3 py-1 bg-green-500/20 text-green-400 rounded text-xs md:text-sm">
                            ➕ إضافة لاعبين
                          </span>
                        )}
                        {user.canDeletePlayers && (
                          <span className="px-2 md:px-3 py-1 bg-red-500/20 text-red-400 rounded text-xs md:text-sm">
                            🗑️ حذف لاعبين
                          </span>
                        )}
                        {user.canManageUsers && (
                          <span className="px-2 md:px-3 py-1 bg-purple-500/20 text-purple-400 rounded text-xs md:text-sm">
                            👑 إدارة المستخدمين
                          </span>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    {!isZIAD && (
                      <div className="flex gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleSave(user.id)}
                              className="p-1.5 md:p-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-all active:scale-95"
                              title="حفظ"
                            >
                              <Save size={14} className="md:w-5 md:h-5" />
                            </button>
                            <button
                              onClick={() => {
                                soundEffects.playClick();
                                setEditingId(null);
                              }}
                              className="p-1.5 md:p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all active:scale-95"
                              title="إلغاء"
                            >
                              <X size={14} className="md:w-5 md:h-5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEdit(user)}
                              className="p-1.5 md:p-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-all active:scale-95"
                              title="تعديل"
                            >
                              <Edit2 size={14} className="md:w-5 md:h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(user.id, user.username)}
                              className="p-1.5 md:p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all active:scale-95"
                              title="حذف"
                            >
                              <Trash2 size={14} className="md:w-5 md:h-5" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
