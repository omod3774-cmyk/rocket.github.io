import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trophy, Edit2, Trash2, Save, X, Play, Volume2, VolumeX, LogOut, Users } from 'lucide-react';
import { soundEffects } from '@/lib/soundEffects';
import { useAuth, useSyncPlayers } from '@/contexts/AuthContext';

interface Player {
  id: string;
  name: string;
  points: number;
  roundsPlayed: number;
  roundPoints: number[];
}

/**
 * Design Philosophy: Modern Glassmorphism
 * - Glassmorphic cards with backdrop blur effects
 * - Dynamic color gradients (purple, pink, blue)
 * - Smooth animations and transitions
 * - Mobile-first responsive design
 * - Sound effects for all interactions
 */

const DEFAULT_PLAYERS = [
  'Adam',
  'Rashid',
  'Nour',
  'Yassin',
  'A',
  'ZIAD',
  'Yousef',
  'Tz',
  'Bras',
  'Nasser',
  'brother of galal',
  'Galal',
];

// Safe localStorage wrapper
const safeStorage = {
  getItem: (key: string) => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('localStorage not available:', e);
      return null;
    }
  },
  setItem: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('localStorage not available:', e);
    }
  },
};

export default function LeagueStandings() {
  const { currentUser, logout, canEditPoints, canAddPlayers, canDeletePlayers, canManageUsers } = useAuth();
  const syncPlayers = useSyncPlayers();
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentRound, setCurrentRound] = useState(1);
  const [playerName, setPlayerName] = useState('');
  const [playerPoints, setPlayerPoints] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPoints, setEditPoints] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Initialize players from localStorage or use defaults
  useEffect(() => {
    const saved = safeStorage.getItem('leaguePlayers');
    const savedRound = safeStorage.getItem('currentRound');
    const savedMuted = safeStorage.getItem('soundMuted');

    if (saved) {
      try {
        setPlayers(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load players:', e);
        initializeDefaultPlayers();
      }
    } else {
      initializeDefaultPlayers();
    }

    if (savedRound) {
      setCurrentRound(parseInt(savedRound));
    }

    if (savedMuted) {
      const muted = JSON.parse(savedMuted);
      setIsMuted(muted);
      soundEffects.setMuted(muted);
    }

    setIsInitialized(true);
    
    // Initialize audio context on first interaction
    const initAudio = () => {
      soundEffects.ensureInitialized();
      document.removeEventListener('click', initAudio);
      document.removeEventListener('touchstart', initAudio);
    };
    
    document.addEventListener('click', initAudio);
    document.addEventListener('touchstart', initAudio);
    
    return () => {
      document.removeEventListener('click', initAudio);
      document.removeEventListener('touchstart', initAudio);
    };
  }, []);

  const initializeDefaultPlayers = () => {
    const newPlayers = DEFAULT_PLAYERS.map((name) => ({
      id: `${name}-${Date.now()}`,
      name,
      points: 0,
      roundsPlayed: 0,
      roundPoints: [],
    }));
    setPlayers(newPlayers);
  };

  // Save data to localStorage and sync across tabs
  useEffect(() => {
    if (isInitialized) {
      syncPlayers(players);
    }
  }, [players, isInitialized, syncPlayers]);

  // Listen for changes from other tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'leaguePlayers' && e.newValue) {
        try {
          const updatedPlayers = JSON.parse(e.newValue);
          setPlayers(updatedPlayers);
        } catch (err) {
          console.error('Failed to sync players:', err);
        }
      }
      if (e.key === 'currentRound' && e.newValue) {
        try {
          setCurrentRound(parseInt(e.newValue));
        } catch (err) {
          console.error('Failed to sync round:', err);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      safeStorage.setItem('currentRound', currentRound.toString());
      // Trigger storage event for other tabs
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'currentRound',
          newValue: currentRound.toString(),
          storageArea: localStorage,
        })
      );
    }
  }, [currentRound, isInitialized]);

  useEffect(() => {
    safeStorage.setItem('soundMuted', JSON.stringify(isMuted));
  }, [isMuted]);

  // Check if all players have played in current round
  const allPlayersPlayedCurrentRound = players.every(
    (p) => p.roundPoints.length > currentRound - 1
  );

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    soundEffects.setMuted(newMuted);
    if (!newMuted) {
      soundEffects.playClick();
    }
  };

  const addPlayer = () => {
    if (!canAddPlayers) {
      soundEffects.playError();
      alert('ليس لديك صلاحية لإضافة لاعبين');
      return;
    }

    const name = playerName.trim();
    const points = parseInt(playerPoints) || 0;

    if (!name) {
      soundEffects.playError();
      alert('الرجاء إدخال اسم اللاعب!');
      return;
    }

    soundEffects.playSuccess();

    const newPlayer: Player = {
      id: `${name}-${Date.now()}`,
      name,
      points,
      roundsPlayed: points > 0 ? 1 : 0,
      roundPoints: points > 0 ? [points] : [],
    };

    const updatedPlayers = [...players, newPlayer];
    setPlayers(updatedPlayers);
    syncPlayers(updatedPlayers);
    setPlayerName('');
    setPlayerPoints('');
  };

  const deletePlayer = (id: string) => {
    if (!canDeletePlayers) {
      soundEffects.playError();
      alert('ليس لديك صلاحية لحذف لاعبين');
      return;
    }

    const player = players.find((p) => p.id === id);
    if (player && confirm(`هل أنت متأكد من حذف ${player.name}؟`)) {
      soundEffects.playDelete();
      const updatedPlayers = players.filter((p) => p.id !== id);
      setPlayers(updatedPlayers);
      syncPlayers(updatedPlayers);
    }
  };

  const startEdit = (player: Player) => {
    soundEffects.playEdit();
    setEditingId(player.id);
    setEditName(player.name);
    setEditPoints(player.points.toString());
  };

  const updatePlayerRoundPoints = (id: string, points: number) => {
    if (!canEditPoints) {
      soundEffects.playError();
      alert('ليس لديك صلاحية لتعديل النقاط');
      return;
    }

    soundEffects.playPoints();
    const player = players.find(p => p.id === id);
    const updatedPlayers = players.map((p) => {
      if (p.id === id) {
        const newRoundPoints = [...p.roundPoints];
        newRoundPoints[currentRound - 1] = points;

        const totalPoints = newRoundPoints.reduce((sum, pts) => sum + pts, 0);
        const roundsPlayed = newRoundPoints.filter((pts) => pts > 0).length;

        // Broadcast notification
        if (player) {
          const notification = {
            type: 'points_updated',
            playerName: player.name,
            newPoints: totalPoints,
            updatedBy: currentUser?.username || 'Unknown',
            timestamp: Date.now(),
          };
          window.dispatchEvent(new CustomEvent('playerNotification', { detail: notification }));
          safeStorage.setItem('lastNotification', JSON.stringify(notification));
        }

        return {
          ...p,
          roundPoints: newRoundPoints,
          points: totalPoints,
          roundsPlayed,
        };
      }
      return p;
    });
    setPlayers(updatedPlayers);
    syncPlayers(updatedPlayers);
  };

  const saveEdit = (id: string) => {
    const name = editName.trim();

    if (!name) {
      soundEffects.playError();
      alert('الرجاء إدخال اسم اللاعب!');
      return;
    }

    soundEffects.playSuccess();

    const updatedPlayers = players.map((p) => {
      if (p.id === id) {
        return {
          ...p,
          name,
        };
      }
      return p;
    });
    setPlayers(updatedPlayers);
    syncPlayers(updatedPlayers);
    setEditingId(null);
  };

  const cancelEdit = () => {
    soundEffects.playClick();
    setEditingId(null);
  };

  const advanceRound = () => {
    if (allPlayersPlayedCurrentRound) {
      soundEffects.playRoundAdvance();
      const newRound = currentRound + 1;
      setCurrentRound(newRound);
      // Trigger storage event for other tabs
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'currentRound',
          newValue: newRound.toString(),
          storageArea: localStorage,
        })
      );
    }
  };

  // Sort players by points descending
  const sortedPlayers = [...players].sort((a, b) => b.points - a.points);

  const totalPlayers = players.length;
  const totalPoints = players.reduce((sum, p) => sum + p.points, 0);
  const avgPoints = totalPlayers > 0 ? (totalPoints / totalPlayers).toFixed(1) : 0;
  const playersPlayedThisRound = players.filter(
    (p) => p.roundPoints.length > currentRound - 1
  ).length;

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-white text-center">
          <div className="text-4xl mb-4">🏆</div>
          <p>جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-3 md:py-8 px-2 md:px-0">
      <div className="container max-w-full">
        {/* Top Bar */}
        <div className="flex justify-between items-center mb-3 md:mb-4 gap-2">
          <div className="text-white/60 text-xs md:text-sm">
            👤 {currentUser?.username} ({currentUser?.role === 'admin' ? 'مدير' : currentUser?.role === 'editor' ? 'محرر' : 'مشاهد'})
          </div>
          <div className="flex gap-2">
            <a
              href="/players"
              className="p-2 md:p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-all text-white active:scale-95"
              title="قائمة اللاعبين"
            >
              🎮
            </a>
            {canManageUsers && (
              <a
                href="/users"
                className="p-2 md:p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-all text-white active:scale-95"
                title="إدارة المستخدمين"
              >
                <Users size={18} />
              </a>
            )}
            <button
              onClick={toggleMute}
              className="p-2 md:p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-all text-white active:scale-95"
              title={isMuted ? 'تفعيل الصوت' : 'إيقاف الصوت'}
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <button
              onClick={() => {
                soundEffects.playClick();
                if (window.matchMedia('(display-mode: standalone)').matches) {
                  alert('التطبيق مثبت بالفعل!');
                } else {
                  // Try to trigger the install prompt
                  const deferredPrompt = (window as any).deferredPrompt;
                  if (deferredPrompt) {
                    deferredPrompt.prompt();
                    deferredPrompt.userChoice.then((choiceResult: any) => {
                      if (choiceResult.outcome === 'accepted') {
                        soundEffects.playSuccess();
                      }
                      (window as any).deferredPrompt = null;
                    });
                  } else {
                    alert('لتثبيت التطبيق:\nAndroid: اضغط القائمة (⋮) واختر "تثبيت التطبيق"\niPhone: اضغط المشاركة (↗️) واختر "إضافة إلى الشاشة الرئيسية"');
                  }
                }
              }}
              className="p-2 md:p-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:shadow-lg hover:shadow-blue-500/50 border border-blue-500/30 rounded-lg transition-all text-white active:scale-95 text-xs md:text-sm font-semibold"
              title="تحميل التطبيق"
            >
              📱 تحميل
            </button>
            <button
              onClick={() => {
                soundEffects.playClick();
                logout();
              }}
              className="p-2 md:p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-all text-white active:scale-95"
              title="تسجيل الخروج"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="glass-card relative mb-4 md:mb-8 overflow-hidden p-4 md:p-12">
          <h1 className="text-2xl md:text-5xl font-black text-center mb-1 md:mb-2 bg-gradient-to-r from-white via-white/80 to-white/60 bg-clip-text text-transparent flex items-center justify-center gap-2 md:gap-4">
            <span className="float-trophy text-xl md:text-4xl">🏆</span>
            <span>ترتيب الدوري</span>
          </h1>
          <h2 className="text-lg md:text-2xl font-bold text-center mb-4 md:mb-8 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
            AL duo
          </h2>

          {/* Round Info */}
          <div className="mb-4 md:mb-8 p-3 md:p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg md:rounded-xl text-center">
            <div className="text-white/80 mb-1 md:mb-2 text-xs md:text-base">الجولة الحالية</div>
            <div className="text-2xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2 md:mb-3">
              جولة {currentRound}
            </div>
            <div className="text-white/60 text-xs md:text-sm mb-3 md:mb-4">
              {playersPlayedThisRound} من {totalPlayers} لاعبين لعبوا
            </div>
            {allPlayersPlayedCurrentRound && (
              <Button
                onClick={advanceRound}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-semibold px-4 md:px-8 py-2 md:py-3 rounded-lg transition-all hover:shadow-lg hover:shadow-green-500/50 flex items-center gap-2 mx-auto text-xs md:text-base active:scale-95"
              >
                <Play size={14} className="md:w-5 md:h-5" />
                الانتقال للجولة التالية
              </Button>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-2 md:gap-4">
            <div 
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg md:rounded-xl p-2 md:p-6 text-center hover:border-purple-500/50 transition-all cursor-pointer active:scale-95"
              onClick={() => soundEffects.playClick()}
            >
              <div className="text-xl md:text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-0 md:mb-2">
                {totalPlayers}
              </div>
              <div className="text-xs md:text-sm text-white/60 font-medium">لاعبين</div>
            </div>
            <div 
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg md:rounded-xl p-2 md:p-6 text-center hover:border-pink-500/50 transition-all cursor-pointer active:scale-95"
              onClick={() => soundEffects.playClick()}
            >
              <div className="text-xl md:text-3xl font-bold bg-gradient-to-r from-pink-400 to-blue-400 bg-clip-text text-transparent mb-0 md:mb-2">
                {totalPoints}
              </div>
              <div className="text-xs md:text-sm text-white/60 font-medium">نقاط</div>
            </div>
            <div 
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg md:rounded-xl p-2 md:p-6 text-center hover:border-yellow-500/50 transition-all cursor-pointer active:scale-95"
              onClick={() => soundEffects.playClick()}
            >
              <div className="text-xl md:text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent mb-0 md:mb-2">
                {avgPoints}
              </div>
              <div className="text-xs md:text-sm text-white/60 font-medium">متوسط</div>
            </div>
          </div>
        </div>

        {/* Add Player Section */}
        <div className="glass-card relative mb-4 md:mb-8 overflow-hidden p-3 md:p-8">
          <h2 className="text-base md:text-2xl font-bold text-white mb-3 md:mb-6">إضافة لاعب</h2>
          <div className="flex flex-col gap-2 md:gap-3">
            <Input
              type="text"
              placeholder="اسم اللاعب"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addPlayer()}
              className="w-full bg-white/5 border-white/10 text-white placeholder:text-white/40 rounded-lg text-xs md:text-base py-2 md:py-3 px-3 md:px-4"
            />
            <Button
              onClick={addPlayer}
              disabled={!canAddPlayers}
              className={`w-full font-semibold px-4 md:px-8 py-2 md:py-3 rounded-lg transition-all text-xs md:text-base active:scale-95 ${
                canAddPlayers
                  ? 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white hover:shadow-lg hover:shadow-purple-500/50'
                  : 'bg-white/10 text-white/50 cursor-not-allowed'
              }`}
              title={canAddPlayers ? 'إضافة لاعب' : 'ليس لديك صلاحية'}
            >
              إضافة
            </Button>
          </div>
        </div>

        {/* Standings Table */}
        <div className="glass-card relative overflow-hidden p-3 md:p-8">
          <h2 className="text-base md:text-2xl font-bold text-white mb-3 md:mb-6">ترتيب اللاعبين</h2>

          {sortedPlayers.length === 0 ? (
            <div className="text-center py-8 md:py-16">
              <div className="text-3xl md:text-5xl mb-3 md:mb-4">🎮</div>
              <h3 className="text-base md:text-xl font-semibold text-white mb-1 md:mb-2">لا يوجد لاعبين</h3>
              <p className="text-white/60 text-xs md:text-base">ابدأ بإضافة لاعبين جدد!</p>
            </div>
          ) : (
            <div className="space-y-2 md:space-y-3">
              {sortedPlayers.map((player, index) => {
                const isTop3 = index < 3;
                const isEditing = editingId === player.id;
                const currentRoundPoints = player.roundPoints[currentRound - 1] || 0;

                return (
                  <div
                    key={player.id}
                    className={`flex items-center gap-2 md:gap-4 p-2 md:p-5 rounded-lg md:rounded-xl transition-all ${
                      isTop3
                        ? 'bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 hover:border-yellow-500/50'
                        : 'bg-white/5 border border-white/10 hover:border-purple-500/30'
                    }`}
                  >
                    {/* Rank */}
                    <div
                      className={`w-8 h-8 md:w-12 md:h-12 rounded-lg flex items-center justify-center font-bold text-xs md:text-lg flex-shrink-0 cursor-pointer active:scale-95 ${
                        isTop3
                          ? 'bg-gradient-to-br from-yellow-400 to-orange-400 text-black'
                          : 'bg-white/10 text-white'
                      }`}
                      onClick={() => soundEffects.playClick()}
                    >
                      {index + 1}
                    </div>

                    {/* Player Info */}
                    <div className="flex-1 min-w-0">
                      {isEditing ? (
                        <Input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-white/10 border-white/20 text-white text-xs md:text-base py-1 md:py-2 px-2 md:px-3"
                        />
                      ) : (
                        <div className="text-white font-semibold text-xs md:text-lg truncate">
                          {player.name}
                        </div>
                      )}
                      <div className="text-white/50 text-xs md:text-sm">
                        {player.roundsPlayed} جولات
                      </div>
                    </div>

                    {/* Round Points Input */}
                    <div className="text-center flex-shrink-0">
                      <Input
                        type="number"
                        value={currentRoundPoints}
                        onChange={(e) =>
                          updatePlayerRoundPoints(player.id, parseInt(e.target.value) || 0)
                        }
                        className="w-12 md:w-20 bg-white/10 border-white/20 text-white text-center text-xs md:text-base py-1 md:py-2"
                        min="0"
                        disabled={isEditing}
                      />
                      <div className="text-white/50 text-xs">ج{currentRound}</div>
                    </div>

                    {/* Total Points */}
                    <div 
                      className="text-center flex-shrink-0 cursor-pointer active:scale-95"
                      onClick={() => soundEffects.playClick()}
                    >
                      <div className="text-white font-bold text-sm md:text-xl">
                        {player.points}
                      </div>
                      <div className="text-white/50 text-xs">إجمالي</div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1 md:gap-2 flex-shrink-0">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => saveEdit(player.id)}
                            className="p-1 md:p-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-all active:scale-95"
                            title="حفظ"
                          >
                            <Save size={14} className="md:w-5 md:h-5" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="p-1 md:p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all active:scale-95"
                            title="إلغاء"
                          >
                            <X size={14} className="md:w-5 md:h-5" />
                          </button>
                        </>
                      ) : (
                        <>
                          {canAddPlayers && (
                            <button
                              onClick={() => startEdit(player)}
                              className="p-1 md:p-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-all active:scale-95"
                              title="تعديل"
                            >
                              <Edit2 size={14} className="md:w-5 md:h-5" />
                            </button>
                          )}
                          {canDeletePlayers && (
                            <button
                              onClick={() => deletePlayer(player.id)}
                              className="p-1 md:p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all active:scale-95"
                              title="حذف"
                            >
                              <Trash2 size={14} className="md:w-5 md:h-5" />
                            </button>
                          )}
                        </>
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
