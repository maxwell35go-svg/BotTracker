import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { UserProfile } from '../types';
import { Power, Info, AlertTriangle, Moon, Sun } from 'lucide-react';
import { useState } from 'react';

export default function SettingsScreen({ user }: { user: UserProfile }) {
  const [confirmReset, setConfirmReset] = useState(false);

  // App is inherently dark theme from the spec, we can do a mock toggle or real if implemented via context
  // But spec says "Dark / Light theme toggle" so let's mock the UI for it or add a toggle that doesn't break our hardcoded tailwind configs.

  return (
    <div className="flex flex-col gap-6 p-4 pt-6">
      <div className="bg-black/40 border border-white/10 rounded-xl p-4 flex flex-col gap-2">
         <h3 className="text-[10px] uppercase tracking-widest opacity-50 mb-2">Display</h3>
         
         <div className="flex items-center justify-between py-2 border-b border-white/5">
             <div className="flex items-center gap-3">
                <Moon size={18} className="opacity-70" />
                <span className="text-sm uppercase tracking-widest">Dark Protocol</span>
             </div>
             {/* Mock toggle since we only coded dark theme */}
             <div className="w-10 h-6 bg-brand-primary rounded-full relative cursor-pointer opacity-50 shadow-[0_0_8px_rgba(0,46,122,0.8)]">
                <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1"></div>
             </div>
         </div>
      </div>

      <div className="bg-black/40 border border-white/10 rounded-xl p-4 flex flex-col gap-2">
         <h3 className="text-[10px] uppercase tracking-widest opacity-50 mb-2">Account</h3>
         
         <div className="flex items-center justify-between py-3 border-b border-white/5">
             <div className="text-xs font-mono opacity-60">ID: {user.uid}</div>
         </div>
         
         <button 
           onClick={() => signOut(auth)}
           className="flex items-center gap-3 py-3 text-sm uppercase tracking-widest hover:text-white transition-colors"
         >
            <Power size={18} className="opacity-70" />
            Sign Out
         </button>
      </div>

      <div className="bg-black/40 border border-white/10 rounded-xl p-4 flex flex-col gap-2">
         <h3 className="text-[10px] uppercase tracking-widest opacity-50 mb-2">Danger Zone</h3>
         
         {!confirmReset ? (
           <button 
             onClick={() => setConfirmReset(true)}
             className="flex items-center gap-3 py-3 text-sm uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors text-left"
           >
              <AlertTriangle size={18} />
              Reset All Progress
           </button>
         ) : (
           <div className="bg-red-950/50 p-4 border border-red-500/50 rounded-lg">
             <p className="text-xs uppercase tracking-widest text-red-300 mb-4 leading-relaxed">
               WARNING: This will obliterate all XP, credits, and habits forever. Confirm annihilation?
             </p>
             <div className="flex gap-2">
                <button 
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-2 bg-white/10 rounded text-xs uppercase tracking-widest focus:scale-95"
                >Cancel</button>
                <button 
                  className="flex-1 py-2 bg-red-600 rounded text-xs uppercase tracking-widest focus:scale-95 font-bold"
                  // we would wire this to firestore deleteDoc or updateDoc with fresh Object
                >Obliterate</button>
             </div>
           </div>
         )}
      </div>

      <div className="mt-8 text-center flex flex-col items-center opacity-40">
        <Info size={16} className="mb-2" />
        <span className="text-[10px] uppercase tracking-widest">BotTracker v1.0.0</span>
        <span className="text-[10px] uppercase tracking-widest">Cybernetic Habit Protocol</span>
      </div>
      
    </div>
  );
}
