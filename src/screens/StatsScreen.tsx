import { UserProfile, HABITS } from '../types';
import { Zap, Coins, Activity, Target } from 'lucide-react';
import { AvatarRobot } from '../components/Sprites';

export default function StatsScreen({ user }: { user: UserProfile }) {
  const level = Math.min(5, Math.floor(user.totalXP / 500) + 1);
  const nextXP = level * 500;
  const currentLevelXP = level === 5 ? 500 : user.totalXP % 500;

  // Let's create a fake 7-day activity graph based on XP total history (simulate with last 7 history items if needed, or just random bars for demo)
  const barHeights = [20, 60, 40, 100, 30, 80, 50]; 

  return (
    <div className="flex flex-col gap-6 p-4 pt-6">
      {/* 7-day Activity Graph */}
      <div className="bg-black/40 border border-brand-primary/20 rounded-xl p-5 shadow-[inset_0_0_15px_rgba(0,0,0,0.5)]">
         <h3 className="text-xs uppercase tracking-widest opacity-70 mb-6">Last 7 Days (XP)</h3>
         
         <div className="flex items-end justify-between h-24 gap-2 mb-2">
           {barHeights.map((h, i) => (
             <div key={i} className="flex-1 bg-brand-primary/20 hover:bg-brand-primary/50 relative group transition-colors rounded-sm overflow-hidden" style={{ height: '100%' }}>
               <div className="absolute bottom-0 w-full bg-brand-primary" style={{ height: `${h}%` }} />
             </div>
           ))}
         </div>
         <div className="flex justify-between text-[8px] uppercase tracking-widest opacity-40 mt-2">
            <span>D-7</span>
            <span>D-6</span>
            <span>D-5</span>
            <span>D-4</span>
            <span>D-3</span>
            <span>D-2</span>
            <span>Tdy</span>
         </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
           <div className="text-[10px] uppercase tracking-widest opacity-60 mb-2">Total XP</div>
           <div className="text-2xl text-yellow-400 leading-none">{user.totalXP}</div>
        </div>
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
           <div className="text-[10px] uppercase tracking-widest opacity-60 mb-2">Perfect Days</div>
           <div className="text-2xl text-emerald-400 leading-none">{user.perfectDays}</div>
        </div>
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
           <div className="text-[10px] uppercase tracking-widest opacity-60 mb-2">Best Streak</div>
           <div className="text-2xl text-orange-400 leading-none">{user.bestStreak}</div>
        </div>
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
           <div className="text-[10px] uppercase tracking-widest opacity-60 mb-2">Total Modules</div>
           <div className="text-2xl text-brand-primary leading-none">3</div>
        </div>
      </div>

      <div className="bg-black/40 border border-brand-primary/20 rounded-xl p-5">
         <h3 className="text-xs uppercase tracking-widest opacity-70 mb-4 flex items-center justify-between">
            <span>Trophy Room</span>
            <Target className="w-4 h-4 text-yellow-400" />
         </h3>
         <div className="grid grid-cols-3 gap-2">
           <div className={`flex flex-col items-center p-2 rounded-lg border ${user.bestStreak >= 7 ? 'border-yellow-400/50 bg-yellow-400/10' : 'border-white/5 opacity-50 grayscale'}`}>
             <div className="w-8 h-8 rounded-full bg-yellow-400/20 flex items-center justify-center mb-1">🔥</div>
             <span className="text-[8px] uppercase tracking-widest text-center leading-tight">7-Day Streak Master</span>
           </div>
           <div className={`flex flex-col items-center p-2 rounded-lg border ${user.perfectDays >= 1 ? 'border-emerald-400/50 bg-emerald-400/10' : 'border-white/5 opacity-50 grayscale'}`}>
             <div className="w-8 h-8 rounded-full bg-emerald-400/20 flex items-center justify-center mb-1">⭐</div>
             <span className="text-[8px] uppercase tracking-widest text-center leading-tight">Perfect Day Hero</span>
           </div>
           <div className={`flex flex-col items-center p-2 rounded-lg border ${level >= 3 ? 'border-blue-400/50 bg-blue-400/10' : 'border-white/5 opacity-50 grayscale'}`}>
             <div className="w-8 h-8 rounded-full bg-blue-400/20 flex items-center justify-center mb-1">🛡️</div>
             <span className="text-[8px] uppercase tracking-widest text-center leading-tight">Iron Fortress</span>
           </div>
         </div>
      </div>

      <div className="bg-black/40 border border-brand-primary/20 rounded-xl p-5 mb-8">
         <h3 className="text-xs uppercase tracking-widest opacity-70 mb-4">Habit Registry</h3>
         <div className="flex flex-col gap-4">
           {Object.values(HABITS).map((def) => {
             const state = user.habits[def.id];
             return (
               <div key={def.id} className="flex justify-between items-center border-b border-white/5 pb-2 last:border-0 last:pb-0">
                  <span className="opacity-90">{def.name}</span>
                  <div className="flex items-center gap-4 text-xs opacity-60">
                    <span className="w-16 text-right">Cur: {state.currentStreak}D</span>
                    <span className="w-16 text-right text-orange-400">Max: {state.bestStreak}D</span>
                  </div>
               </div>
             )
           })}
         </div>
      </div>

    </div>
  );
}
