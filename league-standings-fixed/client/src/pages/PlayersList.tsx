import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { soundEffects } from '@/lib/soundEffects';
import { Edit2, Save, X } from 'lucide-react';

// Rocket League ranks with Arabic names
const ROCKET_LEAGUE_RANKS = [
  { name: 'برونز', icon: '🥉', color: 'from-amber-700 to-amber-600' },
  { name: 'فضة', icon: '🥈', color: 'from-gray-400 to-gray-300' },
  { name: 'ذهب', icon: '🥇', color: 'from-yellow-500 to-yellow-400' },
  { name: 'بلاتين', icon: '💎', color: 'from-cyan-400 to-cyan-300' },
  { name: 'ماس', icon: '💠', color: 'from-blue-500 to-blue-400' },
  { name: 'أسطورة', icon: '⭐', color: 'from-purple-600 to-purple-500' },
];

interface Player {
  id: string;
  username: string;
  role: string;
  rank?: string;
}

export default function PlayersList() {
  const { currentUser, getAllUsers, updateUserPermissions } = useAuth();
  const [players, setPlayers] = useState<Player[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRank, setEditRank] = useState<string>('');
  const isZIAD = currentUser?.username === 'ZIAD';

  useEffect(() => {
    const users = getAllUsers();
    const playersList = users
      .filter((u) => u.username !== 'ZIAD' && u.username !== 'admin' && u.username !== 'editor' && u.username !== 'viewer')
      .map((u) => ({
        id: u.id,
        username: u.username,
        role: u.role,
        rank: (u as any).rank || 'برونز',
      }));
    setPlayers(playersList);
  }, [getAllUsers]);

  const handleEditRank = (player: Player) => {
    soundEffects.playEdit();
    setEditingId(player.id);
    setEditRank(player.rank || 'برونز');
  };

  const handleSaveRank = (playerId: string) => {
    soundEffects.playSuccess();
    updateUserPermissions(playerId, { rank: editRank } as any);
    setPlayers(
      players.map((p) => (p.id === playerId ? { ...p, rank: editRank } : p))
    );
    setEditingId(null);
  };

  const getRankInfo = (rankName: string) => {
    return ROCKET_LEAGUE_RANKS.find((r) => r.name === rankName) || ROCKET_LEAGUE_RANKS[0];
  };

  return (
    <div className="min-h-screen bg-background py-4 md:py-8 px-2 md:px-0">
      <div className="container max-w-full">
        <div className="glass-card relative overflow-hidden p-4 md:p-8">
          <div className="flex items-center gap-3 mb-2 md:mb-4">
            <span className="text-3xl md:text-4xl">🚀</span>
            <h1 className="text-2xl md:text-4xl font-bold text-white">
              🎮 قائمة اللاعبين
            </h1>
          </div>
          <p className="text-white/60 text-sm md:text-base mb-6 md:mb-8">
            {isZIAD ? 'اختر رتبة جديدة للاعب' : 'عرض رتب اللاعبين'}
          </p>

          {players.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🎯</div>
              <p className="text-white/60">لا توجد لاعبين حتى الآن</p>
              <p className="text-white/40 text-sm">سيظهر اللاعبون هنا عند إنشاء حسابات جديدة</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {players.map((player) => {
                const rankInfo = getRankInfo(player.rank || 'برونز');
                const isEditing = editingId === player.id;

                return (
                  <div
                    key={player.id}
                    className={`relative overflow-hidden rounded-lg md:rounded-xl p-4 md:p-6 border border-white/10 hover:border-purple-500/30 transition-all bg-gradient-to-br ${rankInfo.color} opacity-20 hover:opacity-30`}
                  >
                    <div className="relative z-10">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-3xl md:text-4xl">{rankInfo.icon}</div>
                        {isZIAD && !isEditing && (
                          <button
                            onClick={() => handleEditRank(player)}
                            className="p-1.5 md:p-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-all active:scale-95"
                            title="تعديل الرتبة"
                          >
                            <Edit2 size={14} className="md:w-5 md:h-5" />
                          </button>
                        )}
                      </div>

                      {/* Player Name */}
                      <h3 className="text-white font-bold text-lg md:text-xl mb-2 truncate">
                        {player.username}
                      </h3>

                      {/* Rank Display or Edit */}
                      {isEditing ? (
                        <div className="space-y-3">
                          <select
                            value={editRank}
                            onChange={(e) => setEditRank(e.target.value)}
                            className="w-full bg-white/10 border border-white/20 text-white rounded-lg text-xs md:text-sm py-2 px-3"
                          >
                            {ROCKET_LEAGUE_RANKS.map((rank) => (
                              <option key={rank.name} value={rank.name} className="bg-slate-900">
                                {rank.icon} {rank.name}
                              </option>
                            ))}
                          </select>

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSaveRank(player.id)}
                              className="flex-1 p-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-all active:scale-95 text-xs md:text-sm font-semibold flex items-center justify-center gap-1"
                            >
                              <Save size={14} />
                              حفظ
                            </button>
                            <button
                              onClick={() => {
                                soundEffects.playClick();
                                setEditingId(null);
                              }}
                              className="flex-1 p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all active:scale-95 text-xs md:text-sm font-semibold flex items-center justify-center gap-1"
                            >
                              <X size={14} />
                              إلغاء
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{rankInfo.icon}</span>
                          <span className="text-white font-semibold text-sm md:text-base">
                            {player.rank || 'برونز'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
