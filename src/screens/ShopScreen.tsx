import { useState } from 'react';
import { UserProfile } from '../types';
import { Coins, Zap, Shield, ShoppingCart, Check } from 'lucide-react';
import { db, handleFirestoreError, getTodayStr } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';

const ITEMS = [
  { id: 'xpBoost', name: 'XP Boost 25%', desc: 'Accelerate growth protocols for 24h', price: 50, type: 'boost' as const },
  { id: 'doubleCash', name: 'Double Cash Boost', desc: 'Dual-core reward cycles for 24h', price: 75, type: 'boost' as const },
  { id: 'streakShield', name: 'Streak Shield', desc: 'Protect sequence integrity for 24h', price: 100, type: 'boost' as const },
];

const COSMETICS = [
  { id: 'dino', name: 'Dino Backpack', price: 100 },
  { id: 'cap', name: 'Baseball Cap', price: 80 },
  { id: 'mayor', name: 'Mayor Sash', price: 200 },
  { id: 'santa', name: 'Santa\'s Face', price: 500 },
];

export default function ShopScreen({ user }: { user: UserProfile }) {
  const [toast, setToast] = useState<string | null>(null);

  const handlePurchase = (item: typeof ITEMS[0] | typeof COSMETICS[0]) => {
    if (user.currentCash < item.price) return;

    // Check if duplicate cosmetic purchase
    if ('type' in item === false && user.purchasedCosmetics.includes(item.id)) return;
    
    // Process Purchase
    const today = getTodayStr();
    const updates: any = {
      currentCash: user.currentCash - item.price
    };

    if ('type' in item && item.type === 'boost') {
       if (item.id === 'xpBoost') updates['activeBoosts.xpBoostDate'] = today;
       if (item.id === 'doubleCash') updates['activeBoosts.doubleCashDate'] = today;
       if (item.id === 'streakShield') updates['activeBoosts.shieldDate'] = today;
    } else {
       updates.purchasedCosmetics = [...user.purchasedCosmetics, item.id];
    }

    updateDoc(doc(db, 'users', user.uid), updates)
      .then(() => {
        setToast(`Acquired: ${item.name}`);
        setTimeout(() => setToast(null), 3000);
      })
      .catch(e => handleFirestoreError(e, 'update' as any, `users/${user.uid}`));
  };

  const isBoostActive = (id: string) => {
    const today = getTodayStr();
    switch (id) {
      case 'xpBoost': return user.activeBoosts.xpBoostDate === today;
      case 'doubleCash': return user.activeBoosts.doubleCashDate === today;
      case 'streakShield': return user.activeBoosts.shieldDate === today;
      default: return false;
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 pb-12 pt-6 relative">
       {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.8)] border border-emerald-400 font-bold uppercase text-sm animate-bounce flex items-center gap-2">
          <Check size={16} /> {toast}
        </div>
      )}

      <div>
         <h3 className="text-xs uppercase tracking-widest opacity-70 mb-4 px-2">System Boosts (24h)</h3>
         <div className="flex flex-col gap-3">
           {ITEMS.map((item) => {
             const active = isBoostActive(item.id);
             const canAfford = user.currentCash >= item.price;

             return (
               <div key={item.id} className={`flex items-center justify-between p-4 rounded-xl border ${active ? 'border-brand-primary bg-brand-primary/10' : 'border-white/10 bg-white/5'} transition-all`}>
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center">
                        {item.id === 'xpBoost' && <Zap size={20} className="text-yellow-400" />}
                        {item.id === 'doubleCash' && <Coins size={20} className="text-emerald-400" />}
                        {item.id === 'streakShield' && <Shield size={20} className="text-brand-primary" />}
                     </div>
                     <div>
                        <div className="text-sm uppercase tracking-widest font-bold">{item.name}</div>
                        <div className="text-[9px] opacity-60 uppercase">{item.desc}</div>
                     </div>
                  </div>
                  <div>
                    {active ? (
                      <div className="px-3 py-1.5 bg-brand-primary rounded text-[9px] font-bold uppercase tracking-widest border border-blue-400 shadow-[0_0_10px_rgba(0,46,122,0.8)]">Active</div>
                    ) : (
                      <button 
                        onClick={() => handlePurchase(item)}
                        disabled={!canAfford}
                        className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest transition-all ${canAfford ? 'bg-white/10 text-white hover:bg-white/20 active:scale-95 cursor-pointer' : 'opacity-30 cursor-not-allowed bg-black/50'}`}
                      >
                         {item.price} <Coins size={10} className="inline opacity-80" />
                      </button>
                    )}
                  </div>
               </div>
             )
           })}
         </div>
      </div>

      <div>
         <h3 className="text-xs uppercase tracking-widest opacity-70 mb-4 px-2 mt-4">Gear & Skins</h3>
         <div className="grid grid-cols-2 gap-4">
            {COSMETICS.map((item) => {
              const owned = user.purchasedCosmetics.includes(item.id);
              const canAfford = user.currentCash >= item.price;
              const isEquipped = user.activeCosmetics.includes(item.id);

              return (
                 <div key={item.id} className="bg-black/40 border border-brand-primary/20 rounded-xl p-4 flex flex-col justify-between shadow-[inset_0_0_15px_rgba(0,0,0,0.5)] h-40 relative group">
                    <div className="absolute top-2 right-2 text-[9px] text-brand-primary tracking-widest">{item.price}C</div>
                    <div className="flex-1 flex items-center justify-center mb-2 mt-4">
                       {item.id === 'mayor' ? (
                         <img src="https://res.cloudinary.com/deuf8cume/image/upload/f_auto,q_auto/noFilter_oyzvyl" alt={item.name} className="w-12 h-12 object-contain pixelated" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                       ) : item.id === 'dino' ? (
                         <img src="https://res.cloudinary.com/deuf8cume/image/upload/f_auto,q_auto/image_z1fwy3" alt={item.name} className="w-12 h-12 object-contain pixelated" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                       ) : item.id === 'cap' ? (
                         <img src="https://res.cloudinary.com/deuf8cume/image/upload/f_auto,q_auto/image_k8aht5" alt={item.name} className="w-12 h-12 object-contain pixelated" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                       ) : item.id === 'santa' ? (
                         <img src="https://res.cloudinary.com/deuf8cume/image/upload/f_auto,q_auto/image_m3u6cl" alt={item.name} className="w-12 h-12 object-contain pixelated" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                       ) : (
                         <div className="w-12 h-12 bg-gray-100/10 border border-white/10 rounded overflow-hidden flex items-center justify-center p-2">
                             <div className="w-4 h-4 bg-white/20 shadow-[4px_0_0_rgba(255,255,255,0.2),-4px_0_0_rgba(255,255,255,0.2),0_4px_0_rgba(255,255,255,0.2),0_-4px_0_rgba(255,255,255,0.2)]"></div>
                         </div>
                       )}
                    </div>
                    <div className="text-center text-[10px] uppercase font-bold tracking-widest opacity-90 mb-3 leading-tight">{item.name}</div>
                    
                    {owned ? (
                      <button 
                         className={`w-full py-2 rounded text-[10px] tracking-widest font-bold uppercase transition-all ${isEquipped ? 'bg-brand-primary/50 text-white border border-brand-primary' : 'bg-white/5 hover:bg-white/10'}`}
                         onClick={() => {
                            // equip toggle logic
                            let newCosmetics = [...user.activeCosmetics];
                            if(isEquipped) newCosmetics = newCosmetics.filter(c => c !== item.id);
                            else newCosmetics.push(item.id);
                            updateDoc(doc(db, 'users', user.uid), { activeCosmetics: newCosmetics });
                         }}
                      >
                         {isEquipped ? 'Equipped' : 'Equip'}
                      </button>
                    ) : (
                      <button 
                         disabled={!canAfford}
                         onClick={() => handlePurchase(item)}
                         className={`w-full py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-all ${canAfford ? 'bg-brand-primary/80 hover:bg-brand-primary active:scale-95' : 'opacity-20 cursor-not-allowed bg-black/60'}`}
                      >
                         Acquire
                      </button>
                    )}
                 </div>
              )
            })}
         </div>
      </div>
    </div>
  );
}
