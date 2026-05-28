import { useState, useEffect, useRef } from 'react';
import { ShieldAlert, Zap, Coins, CheckSquare, Square, Activity, BookOpen, Moon, FastForward, Rewind } from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, HABITS, HabitId } from '../types';
import { getTodayStr, db, handleFirestoreError } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { AvatarRobot, BossSprite } from '../components/Sprites';

export default function ArenaScreen({ user }: { user: UserProfile }) {
  const [checkingInfo, setCheckingInfo] = useState<{ id: HabitId, msg: string } | null>(null);
  const [checkingTimeout, setCheckingTimeout] = useState<NodeJS.Timeout | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  
  const today = getTodayStr();
  
  const level = Math.min(5, Math.floor(user.totalXP / 500) + 1);
  const nextXP = level * 500;
  const currentLevelXP = level === 5 ? 500 : user.totalXP % 500;
  const progressPercent = level === 5 ? 100 : (currentLevelXP / 500) * 100;
  
  const [showLevelUp, setShowLevelUp] = useState(false);
  const prevLevelRef = useRef(level);

  useEffect(() => {
    if (level > prevLevelRef.current) {
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 4000);
      prevLevelRef.current = level;
    }
  }, [level]);

  // Calculate HP mapping
  const completedHabitsToday = Object.values(user.habits).filter(h => h.lastCompletedDate === today).length;
  const missingHabitsYesterday = user.lastActiveDate !== today ? 
    Object.values(user.habits).filter(h => h.lastCompletedDate !== user.lastActiveDate).length : 0;
    
  const hasAttack = user.lastActiveDate !== today && missingHabitsYesterday > 0;
  
  // Set last active day if it's new
  useEffect(() => {
    if (user.lastActiveDate !== today && user.lastActiveDate !== '') {
      // It's a new day! Handle attack logic. We need to reset streaks if missed.
      const updates: any = { lastActiveDate: today };
      Object.keys(user.habits).forEach((h) => {
        const hid = h as HabitId;
        if (user.habits[hid].lastCompletedDate !== user.lastActiveDate) {
           // Streak Reset
           updates[`habits.${hid}.currentStreak`] = 0;
        }
      });
      // apply update
      updateDoc(doc(db, 'users', user.uid), updates).catch(e => handleFirestoreError(e, 'update' as any, `users/${user.uid}`));
    }
  }, [today, user]);

  const handleHabitCheck = (habitId: HabitId) => {
    if (user.habits[habitId].lastCompletedDate === today) return; // already done

    const def = HABITS[habitId];
    
    // AI Verification Strings Based on AI Integration guidelines
    const aiMsgs = {
      stretch: 'Camera Computer Vision analyzing physical posture...',
      study: 'NLP reading and grading a voice-recorded journal...',
      sleep: 'Microphone sound recognition checking heartbeat...'
    };
    
    // Fake AI Delay
    setCheckingInfo({ id: habitId, msg: aiMsgs[habitId] || 'Verifying protocol with AI...' });
    
    const timer = setTimeout(() => {
      const updates: any = {};
      
      const newStreak = user.habits[habitId].currentStreak + 1;
      const bestStreak = Math.max(user.habits[habitId].bestStreak, newStreak);
      const overallBestStreak = Math.max(user.bestStreak || 0, bestStreak);
      
      updates[`habits.${habitId}.currentStreak`] = newStreak;
      updates[`habits.${habitId}.bestStreak`] = bestStreak;
      updates[`habits.${habitId}.lastCompletedDate`] = today;
      updates[`habits.${habitId}.history`] = [...user.habits[habitId].history, today];
      updates.bestStreak = overallBestStreak;
      
      // Active Streak Calculations (Multipliers)
      let streakMultiplier = 1.0;
      if (newStreak >= 7) streakMultiplier = 1.5;
      else if (newStreak >= 3) streakMultiplier = 1.2;
      
      // Calculate XP and Cash with Multiplier
      const gainedXP = Math.floor(def.xpReward * streakMultiplier);
      let gainedCash = Math.floor(def.cashReward * streakMultiplier);
      
      updates.totalXP = user.totalXP + gainedXP;
      updates.currentCash = user.currentCash + gainedCash;
      
      // Perfect day check (will we hit 3/3?)
      if (completedHabitsToday === 2) {
        updates.perfectDays = user.perfectDays + 1;
        gainedCash += 25; // Perfect completion bonus
        updates.currentCash = updates.currentCash + 25;
        setToast(`Perfect Day! AI Confirmed. +${gainedXP} XP / +${gainedCash} Cash (x${streakMultiplier})`);
      } else {
        setToast(`Neural Scan Verify: +${gainedXP} XP / +${gainedCash} Cash (x${streakMultiplier})`);
      }

      updateDoc(doc(db, 'users', user.uid), updates)
        .then(() => {
           setCheckingInfo(null);
           setCheckingTimeout(null);
           setTimeout(() => setToast(null), 3000);
        })
        .catch(e => {
          handleFirestoreError(e, 'update' as any, `users/${user.uid}`);
          setCheckingInfo(null);
          setCheckingTimeout(null);
        });
        
    }, 2000);
    setCheckingTimeout(timer);
  };

  const handleCancelCheck = (habitId: HabitId) => {
    if (checkingTimeout) {
      clearTimeout(checkingTimeout);
      setCheckingTimeout(null);
    }
    setCheckingInfo(null);
  };

  const handleSkipBoss = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#22c55e', '#3b82f6', '#eab308']
    });

    // Jump to the next level's XP baseline
    const targetXP = nextXP;
    updateDoc(doc(db, 'users', user.uid), { totalXP: targetXP })
      .then(() => setToast(`Skipped to Level ${level + 1}`))
      .catch(e => handleFirestoreError(e, 'update' as any, `users/${user.uid}`));
  };

  const handleRewindBoss = () => {
    const targetXP = Math.max(0, user.totalXP - 500);
    updateDoc(doc(db, 'users', user.uid), { totalXP: targetXP })
      .then(() => setToast(`Rewound to Level ${Math.max(1, level - 1)}`))
      .catch(e => handleFirestoreError(e, 'update' as any, `users/${user.uid}`));
  };

  const getIcon = (id: HabitId) => {
    switch (id) {
      case 'stretch': return <Activity size={20} className="opacity-80" />;
      case 'study': return <BookOpen size={20} className="opacity-80" />;
      case 'sleep': return <Moon size={20} className="opacity-80" />;
    }
  }

  return (
    <div className="flex flex-col gap-4 p-4 relative">
      {/* Level Up Overlay */}
      {showLevelUp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md transition-opacity animate-in fade-in duration-300">
          <div className="absolute inset-0 pointer-events-none flex justify-center items-center overflow-hidden">
            {[...Array(30)].map((_, i) => (
              <div 
                key={i} 
                className="absolute w-2 h-2 bg-brand-primary/80 rotate-45"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animation: `ping ${1 + Math.random() * 2}s cubic-bezier(0, 0, 0.2, 1) infinite`
                }}
              />
            ))}
          </div>
          
          <div className="flex flex-col items-center scale-110 z-10">
             <div className="text-5xl font-bold uppercase tracking-widest text-yellow-400 animate-pulse drop-shadow-[0_0_20px_rgba(250,204,21,0.8)] mb-8">
               Level Up!
             </div>
             
             <div className="w-40 h-40 border-2 border-brand-primary rounded-xl bg-black/60 flex items-center justify-center relative shadow-[0_0_40px_rgba(0,46,122,0.8)] animate-bounce">
               <div className="absolute inset-0 bg-brand-primary opacity-20 animate-ping rounded-xl" />
               <AvatarRobot level={level} className="scale-150 relative z-10" />
             </div>
             
             <div className="mt-8 text-2xl font-bold opacity-90 tracking-widest uppercase">
               Sys Lvl {level}
             </div>
             <p className="mt-2 text-xs uppercase tracking-widest opacity-60">Protocols Upgraded</p>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-brand-primary text-white px-4 py-2 rounded-xl shadow-[0_0_15px_rgba(0,46,122,0.8)] border border-blue-400">
          <p className="tracking-wide uppercase text-sm font-bold flex items-center justify-center gap-2">
             <Zap size={16} /> {toast}
          </p>
        </div>
      )}
    
      {hasAttack && (
        <div className="bg-red-900/30 border border-red-500/50 rounded-xl p-3 flex animate-pulse items-center gap-3">
          <ShieldAlert className="text-red-500 flex-shrink-0" />
          <p className="text-xs tracking-wider text-red-200">
            ATTACKED BY {level >= 5 ? 'EVIL ROBOT' : level >= 3 ? 'LEISURE' : 'THE SLACKER'}! {missingHabitsYesterday} PROTOCOLS FAILED. HP CRITICAL!
          </p>
        </div>
      )}

      {/* Battle Arena */}
      <div className="bg-black/40 border border-brand-primary/20 rounded-xl p-4 flex flex-col mt-2 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
         <div className="flex justify-between items-center mb-4">
           <div className="flex flex-col">
             <div className="text-[10px] font-bold text-yellow-500 uppercase tracking-widest opacity-80 mb-1">
                {level >= 5 ? 'COSMIC CITADEL' : level >= 3 ? 'IRON FORTRESS' : 'NOVICE FOREST'}
             </div>
             <div className="text-xs uppercase tracking-widest text-brand-secondary opacity-70">
                BOSS: {level >= 5 ? 'EVIL ROBOT' : level >= 3 ? 'LEISURE' : 'THE SLACKER'}
             </div>
           </div>
           
           <div className="flex items-center gap-3">
             <div className="text-xs uppercase tracking-widest text-brand-secondary opacity-70">
                {3 - completedHabitsToday} PROTOCOLS LEFT
             </div>
           </div>
         </div>
         
         <div className="flex gap-1 mb-6">
            {[0, 1, 2].map(i => (
               <div key={i} className="flex-1 h-3 rounded-sm bg-black/60 border border-brand-secondary/20 overflow-hidden">
                 <div className={`h-full bg-red-600 transition-all duration-500 ${completedHabitsToday > i ? 'w-0' : 'w-full'}`} />
               </div>
            ))}
         </div>

         <div className="flex justify-center items-end py-4 h-40">
           <div className="flex items-end justify-between w-full px-4 relative">
             <div className="w-24 h-24 relative flex items-end justify-center transform hover:scale-105 transition-transform">
                <AvatarRobot level={level} />
                <div className="absolute -bottom-6 text-[10px] opacity-50 tracking-widest text-brand-primary">YOU</div>
             </div>
             
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-30 text-xl font-bold tracking-[0.5em] italic">VS</div>
             
             <div className={`w-28 h-28 relative flex items-end justify-center ${completedHabitsToday === 3 ? 'opacity-20 grayscale scale-95 transition-all duration-1000' : 'animate-bounce drop-shadow-[0_0_15px_rgba(255,0,0,0.4)]'}`}>
                <BossSprite level={level} />
                <div className="absolute -bottom-6 text-[10px] opacity-50 tracking-widest text-red-500">BOSS</div>
             </div>
           </div>
         </div>
      </div>

      <div className="flex flex-col gap-3 mt-4">
         <h3 className="text-sm uppercase tracking-widest opacity-80 pl-1">Mission Log</h3>
         
         {Object.values(HABITS).map((def) => {
            const state = user.habits[def.id];
            const isDone = state.lastCompletedDate === today;
            const isChecking = checkingInfo?.id === def.id;

            return (
              <button 
                key={def.id}
                onClick={() => {
                  if (isChecking) handleCancelCheck(def.id);
                  else handleHabitCheck(def.id);
                }}
                disabled={isDone}
                className={`relative flex items-center p-4 rounded-xl border transition-all duration-300
                  ${isDone 
                    ? 'border-green-500/30 bg-green-900/10 opacity-70' 
                    : 'border-white/10 bg-white/5 hover:bg-white/10 active:scale-[0.98]'
                  }
                  ${isChecking ? 'animate-pulse' : ''}
                `}
              >
                <div className="flex flex-col gap-1 flex-1 text-left">
                   <div className="flex items-center gap-3">
                     {getIcon(def.id)}
                     <span className={`text-lg tracking-wide ${isDone ? 'text-green-400 line-through decoration-black/50' : ''}`}>{def.name}</span>
                   </div>
                   <div className="flex gap-4 text-[10px] uppercase tracking-widest opacity-60 ml-[32px]">
                      <span>{def.category}</span>
                      <span className="flex items-center gap-0.5"><Zap size={10} /> +{def.xpReward} XP</span>
                   </div>
                </div>

                <div className="flex flex-col items-end gap-1 px-4">
                   <span className={`text-[10px] uppercase font-bold tracking-widest ${state.currentStreak > 0 ? 'text-orange-400' : 'opacity-40'}`}>
                     {state.currentStreak}D Streak
                   </span>
                   <span className="text-[10px] uppercase opacity-60 text-brand-primary">
                     +{def.cashReward} CASH
                   </span>
                </div>

                <div className="text-brand-primary">
                   {isDone ? <CheckSquare size={24} className="text-green-500 border-none" /> : <Square size={24} opacity={0.3} />}
                </div>

                {isChecking && (
                  <div className="absolute inset-0 bg-brand-bg/80 backdrop-blur-sm rounded-xl flex items-center justify-between px-6 border border-brand-primary/50">
                     <span className="text-xs uppercase tracking-widest animate-pulse flex items-center gap-2">
                        <Activity size={14} className="animate-spin" /> {checkingInfo.msg}
                     </span>
                     <span className="text-[10px] text-red-400 opacity-80 uppercase tracking-widest hover:text-red-300">Tap to Cancel</span>
                  </div>
                )}
              </button>
            )
         })}
      </div>

      <div className="flex gap-3 mt-4 mb-2">
        <button 
          onClick={handleRewindBoss}
          className="text-[10px] uppercase tracking-widest bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 opacity-80 hover:opacity-100"
        >
          <Rewind size={14} /> Rewind
        </button>
        <button 
          onClick={handleSkipBoss}
          className="text-[10px] uppercase tracking-widest bg-brand-primary/20 border border-brand-primary/50 hover:bg-brand-primary/40 active:scale-95 px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 text-brand-primary font-bold shadow-[0_0_10px_rgba(0,46,122,0.4)]"
        >
          Level Up <FastForward size={14} />
        </button>
      </div>
    </div>
  );
}
