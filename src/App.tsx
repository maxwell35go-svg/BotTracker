import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  BarChart2, 
  ShoppingCart, 
  Settings, 
  Calendar, 
  Target,
  LogOut
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, getTodayStr } from './firebase';
import { UserProfile, HABITS, HabitId } from './types';
import ArenaScreen from './screens/ArenaScreen';
import StatsScreen from './screens/StatsScreen';
import ShopScreen from './screens/ShopScreen';
import SettingsScreen from './screens/SettingsScreen';
import { AvatarRobot } from './components/Sprites';
import { Zap, Coins, Heart } from 'lucide-react';

function TopHUD({ user }: { user: UserProfile }) {
  const level = Math.min(5, Math.floor(user.totalXP / 500) + 1);
  const currentLevelXP = level === 5 ? 500 : user.totalXP % 500;
  const progressPercent = level === 5 ? 100 : (currentLevelXP / 500) * 100;
  
  const today = getTodayStr();
  const completedHabitsToday = Object.values(user.habits).filter(h => h.lastCompletedDate === today).length;
  const missingHabitsYesterday = user.lastActiveDate !== today ? 
    Object.values(user.habits).filter(h => h.lastCompletedDate !== user.lastActiveDate).length : 0;
    
  const hpPercent = missingHabitsYesterday > 0 ? 30 : 100;

  return (
    <div className="bg-black/60 backdrop-blur-md pt-safe shadow-md z-40 border-b border-brand-primary/20 sticky top-0">
      <div className="flex flex-col gap-2 p-4 pb-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 border border-brand-primary/50 rounded-xl overflow-hidden bg-black/50 p-1 flex items-center justify-center relative">
               <AvatarRobot level={level} className="scale-125" />
            </div>
            <div>
              <h2 className="tracking-widest uppercase font-bold text-white text-sm">Lv. {level} Hero</h2>
              <div className="text-[10px] text-emerald-400 font-bold tracking-widest flex items-center gap-1">
                 SYSTEM ONLINE
              </div>
            </div>
          </div>
          <div className="flex gap-4">
             <div className="flex flex-col items-end">
               <span className="text-[9px] opacity-60 uppercase font-bold tracking-widest text-yellow-400">XP</span>
               <span className="text-sm font-bold flex items-center gap-1 leading-none text-white"><Zap size={10} className="text-yellow-400"/> {user.totalXP}</span>
             </div>
             <div className="flex flex-col items-end">
               <span className="text-[9px] opacity-60 uppercase font-bold tracking-widest text-emerald-400">Bank</span>
               <span className="text-sm font-bold flex items-center gap-1 leading-none text-white"><Coins size={10} className="text-emerald-400"/> {user.currentCash}</span>
             </div>
          </div>
        </div>

        {/* XP and HP Bars */}
        <div className="flex flex-col gap-1 mt-1">
           <div className="flex justify-between items-center gap-4">
             <div className="flex-1 flex flex-col gap-1">
               <div className="flex justify-between text-[8px] uppercase tracking-widest opacity-80 pl-1 font-bold">
                 <span className="text-brand-primary">XP Progress</span>
                 <span>{currentLevelXP}/500</span>
               </div>
               <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
                 <div className="h-full bg-brand-primary transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,46,122,0.8)]" style={{ width: `${progressPercent}%` }} />
               </div>
             </div>
             
             <div className="flex-1 flex flex-col gap-1">
               <div className="flex justify-between text-[8px] uppercase tracking-widest opacity-80 pl-1 font-bold">
                 <span className="text-red-400 flex items-center gap-1"><Heart size={8} /> HP Core</span>
                 <span>{hpPercent}%</span>
               </div>
               <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
                 <div className="h-full bg-red-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(239,68,68,0.8)]" style={{ width: `${hpPercent}%` }} />
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MainApp />
    </BrowserRouter>
  );
}

function MainApp() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Load or create Firestore doc
        const userRef = doc(db, 'users', firebaseUser.uid);
        const unsubDoc = onSnapshot(userRef, (snapshot) => {
          if (!snapshot.exists()) {
            // Setup new user
            const newUser: UserProfile = {
              uid: firebaseUser.uid,
              totalXP: 0,
              currentCash: 0,
              lastActiveDate: getTodayStr(),
              perfectDays: 0,
              bestStreak: 0,
              purchasedCosmetics: [],
              activeCosmetics: [],
              activeBoosts: { xpBoostDate: '', doubleCashDate: '', shieldDate: '' },
              habits: {
                stretch: { currentStreak: 0, bestStreak: 0, lastCompletedDate: '', history: [] },
                study: { currentStreak: 0, bestStreak: 0, lastCompletedDate: '', history: [] },
                sleep: { currentStreak: 0, bestStreak: 0, lastCompletedDate: '', history: [] },
              },
              createdAt: Date.now(),
              updatedAt: Date.now()
            };
            setDoc(userRef, newUser).catch(e => handleFirestoreError(e, 'create' as any, `users/${firebaseUser.uid}`));
          } else {
            setUser(snapshot.data() as UserProfile);
          }
          setLoading(false);
        }, (error) => handleFirestoreError(error, 'get' as any, `users/${firebaseUser.uid}`));
        
        return () => unsubDoc();
      } else {
        setUser(null);
        setLoading(false);
      }
    });
    return () => unsubAuth();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h1 className="text-4xl text-brand-primary mb-8 tracking-widest text-center">BOT TRACKER</h1>
        <div className="w-full max-w-md bg-white/5 p-6 rounded-xl border border-white/10 text-center">
          <p className="mb-6 opacity-80">Initialize Cybernetic Habit Protocol</p>
          
          {authError && (
            <div className="mb-4 bg-red-900/30 border border-red-500/50 p-3 rounded-lg text-xs text-red-300">
              {authError}
            </div>
          )}

          <button 
            onClick={() => {
              setAuthError(null);
              signInWithPopup(auth, new GoogleAuthProvider()).catch((error) => {
                setAuthError(`Authentication failed: ${error.message}`);
                console.error("Auth error:", error);
              });
            }}
            className="w-full bg-brand-primary active:scale-95 duration-100 ease-in-out text-white p-4 rounded-xl flex items-center justify-center gap-3 font-medium uppercase tracking-wider"
          >
            Authenticate Link
          </button>
        </div>
      </div>
    );
  }

  let mainBgClass = "bg-brand-bg"; // Default (Novice Forest)
  if (user) {
    const level = Math.min(5, Math.floor(user.totalXP / 500) + 1);
    if (level >= 5) mainBgClass = "bg-[#0a001a] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/30 via-[#0a001a] to-[#05000a]"; // Cosmic Citadel
    else if (level >= 3) mainBgClass = "bg-gray-900 bg-[linear-gradient(to_bottom_right,_var(--tw-gradient-stops))] from-red-900/20 via-gray-900 to-black"; // Iron Fortress
    else mainBgClass = "bg-[#0a001a] bg-gradient-to-b from-green-900/20 to-[#0a001a]"; // Novice Forest
  }

  return (
    <div className="h-[100dvh] flex justify-center overflow-hidden bg-black">
      <div className={`w-full max-w-md ${mainBgClass} relative flex flex-col shadow-2xl h-full transition-colors duration-1000`}>
        <TopHUD user={user} />
        <div className="flex-1 overflow-y-auto pb-24 relative">
          <Routes>
            <Route path="/" element={<ArenaScreen user={user} />} />
            <Route path="/stats" element={<StatsScreen user={user} />} />
            <Route path="/shop" element={<ShopScreen user={user} />} />
            <Route path="/settings" element={<SettingsScreen user={user} />} />
          </Routes>
        </div>
        <BottomNav />
      </div>
    </div>
  );
}

function BottomNav() {
  const navigate = useNavigate();
  const loc = useLocation();

  const tabs = [
    { path: '/', icon: <Home size={24} />, label: 'Arena' },
    { path: '/stats', icon: <BarChart2 size={24} />, label: 'Stats' },
    { path: '/shop', icon: <ShoppingCart size={24} />, label: 'Shop' },
    { path: '/settings', icon: <Settings size={24} />, label: 'Sys' },
  ];

  return (
    <div className="absolute bottom-0 w-full bg-[#0a001a] border-t border-white/5 pb-safe px-4 pt-4 pb-6 flex justify-between z-50">
      {tabs.map(t => {
        const isActive = loc.pathname === t.path;
        return (
          <button
            key={t.path}
            onClick={() => navigate(t.path)}
            className={`flex flex-col items-center justify-center gap-1 w-16 active:scale-95 duration-100 ease-in-out ${isActive ? 'text-brand-primary drop-shadow-[0_0_8px_rgba(0,46,122,0.8)]' : 'text-brand-secondary opacity-50'}`}
          >
            {t.icon}
            <span className="text-[10px] uppercase tracking-wider">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

