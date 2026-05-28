/**
 * SVG Pixel Art Sprites
 * All artwork strictly generated via Rects to mimic 8-bit pixel art styling.
 */

export const AvatarRobot = ({ level, className = '' }: { level: number, className?: string }) => {
  // Lvl 1: plain mech
  // Lvl 2: blue legs, dagger
  // Lvl 3: larger, yellow highlights, shield
  // Lvl 4: wand, sunglasses, aura
  // Lvl 5: golden wings, flying, divine glow
  
  if (level >= 5) {
    return (
      <svg viewBox="0 0 32 32" className={`w-full h-full pixelated ${className}`}>
         {/* Golden Aura / Wings */}
         <rect x="2" y="6" width="28" height="20" fill="#fbbf24" opacity="0.3"/>
         <rect x="4" y="8" width="6" height="12" fill="#f59e0b"/>
         <rect x="22" y="8" width="6" height="12" fill="#f59e0b"/>
         {/* Body */}
         <rect x="12" y="10" width="8" height="12" fill="#fbbf24"/>
         {/* Head */}
         <rect x="13" y="4" width="6" height="6" fill="#fcd34d"/>
         <rect x="14" y="6" width="1" height="1" fill="#fff"/>
         <rect x="17" y="6" width="1" height="1" fill="#fff"/>
      </svg>
    );
  } else if (level >= 4) {
    return (
      <svg viewBox="0 0 32 32" className={`w-full h-full pixelated drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] ${className}`}>
         {/* Body */}
         <rect x="12" y="10" width="8" height="10" fill="#9ca3af"/>
         {/* Head */}
         <rect x="13" y="4" width="6" height="6" fill="#9ca3af"/>
         {/* Sunglasses */}
         <rect x="12" y="5" width="8" height="2" fill="#111"/>
         {/* Hat */}
         <rect x="13" y="0" width="6" height="4" fill="#111"/>
         <rect x="11" y="3" width="10" height="1" fill="#111"/>
         {/* Arms/Wand */}
         <rect x="10" y="10" width="2" height="6" fill="#9ca3af"/>
         <rect x="20" y="10" width="2" height="6" fill="#9ca3af"/>
         <rect x="21" y="8" width="1" height="10" fill="#8b5cf6"/> {/* wand */}
         {/* Legs */}
         <rect x="13" y="20" width="2" height="6" fill="#3b82f6"/>
         <rect x="17" y="20" width="2" height="6" fill="#3b82f6"/>
      </svg>
    )
  } else if (level >= 3) {
    return (
      <svg viewBox="0 0 32 32" className={`w-full h-full pixelated ${className}`}>
         {/* Body */}
         <rect x="10" y="10" width="12" height="12" fill="#9ca3af"/>
         <rect x="10" y="10" width="12" height="12" fill="none" stroke="#eab308" strokeWidth="1"/>
         {/* Head */}
         <rect x="13" y="4" width="6" height="6" fill="#9ca3af"/>
         <rect x="14" y="6" width="1" height="1" fill="#111"/>
         <rect x="17" y="6" width="1" height="1" fill="#111"/>
         {/* Shield */}
         <rect x="22" y="12" width="4" height="8" fill="#eab308"/>
         {/* Dagger arm */}
         <rect x="7" y="14" width="3" height="1" fill="#ef4444"/>
         {/* Legs */}
         <rect x="12" y="22" width="3" height="6" fill="#3b82f6"/>
         <rect x="17" y="22" width="3" height="6" fill="#3b82f6"/>
      </svg>
    )
  } else if (level >= 2) {
    return (
      <svg viewBox="0 0 32 32" className={`w-full h-full pixelated drop-shadow-[0_0_2px_rgba(255,255,255,0.8)] ${className}`}>
         {/* Body */}
         <rect x="12" y="10" width="8" height="10" fill="#9ca3af"/>
         {/* Head */}
         <rect x="13" y="4" width="6" height="6" fill="#9ca3af"/>
         <rect x="14" y="6" width="1" height="1" fill="#111"/>
         <rect x="17" y="6" width="1" height="1" fill="#111"/>
         {/* Dagger Arm */}
         <rect x="10" y="10" width="2" height="4" fill="#9ca3af"/>
         <rect x="9" y="14" width="1" height="4" fill="#ef4444"/>
         {/* Empty arm */}
         <rect x="20" y="10" width="2" height="6" fill="#9ca3af"/>
         {/* Blue Legs */}
         <rect x="13" y="20" width="2" height="6" fill="#3b82f6"/>
         <rect x="17" y="20" width="2" height="6" fill="#3b82f6"/>
      </svg>
    )
  }

  // Level 1: Blank grey robot
  return (
    <svg viewBox="0 0 32 32" className={`w-full h-full pixelated ${className}`}>
       {/* Body */}
       <rect x="12" y="10" width="8" height="10" fill="#6b7280"/>
       <rect x="13" y="11" width="6" height="8" fill="#9ca3af"/>
       {/* Head */}
       <rect x="13" y="4" width="6" height="6" fill="#6b7280"/>
       <rect x="14" y="6" width="1" height="1" fill="#374151"/>
       <rect x="17" y="6" width="1" height="1" fill="#374151"/>
       {/* Arms */}
       <rect x="9" y="10" width="2" height="8" fill="#6b7280"/>
       <rect x="21" y="10" width="2" height="8" fill="#6b7280"/>
       {/* Legs */}
       <rect x="13" y="21" width="2" height="5" fill="#6b7280"/>
       <rect x="17" y="21" width="2" height="5" fill="#6b7280"/>
    </svg>
  );
};

export const BossSprite = ({ level, className = '' }: { level: number, className?: string }) => {
  if (level >= 5) {
    // Evil Robot (Blue Light)
    return (
      <svg viewBox="0 0 32 32" className={`w-full h-full pixelated ${className}`}>
        {/* Blue Light Glow */}
        <rect x="4" y="4" width="24" height="24" fill="#3b82f6" opacity="0.3"/>
        {/* TV Head */}
        <rect x="8" y="6" width="16" height="14" fill="#1f2937"/>
        {/* Screen */}
        <rect x="10" y="8" width="12" height="10" fill="#bfdbfe"/>
        {/* Antennas */}
        <rect x="15" y="2" width="2" height="4" fill="#9ca3af"/>
        <rect x="14" y="1" width="4" height="1" fill="#ef4444"/>
        
        {/* Digital Evil Face on screen */}
        <rect x="11" y="10" width="4" height="2" fill="#1e3a8a"/>
        <rect x="17" y="10" width="4" height="2" fill="#1e3a8a"/>
        <rect x="14" y="14" width="4" height="2" fill="#1e3a8a"/>

        {/* Robot Body */}
        <rect x="12" y="20" width="8" height="10" fill="#374151"/>
        <rect x="10" y="22" width="12" height="2" fill="#4b5563"/>
      </svg>
    )
  } else if (level >= 3) {
    // Leisure (Junk Food) - Big Burger Blob
    return (
      <svg viewBox="0 0 32 32" className={`w-full h-full pixelated ${className}`}>
        {/* Burger Top Bun */}
        <rect x="10" y="8" width="12" height="2" fill="#f59e0b"/>
        <rect x="8" y="10" width="16" height="2" fill="#f59e0b"/>
        <rect x="6" y="12" width="20" height="6" fill="#f59e0b"/>
        {/* Sesame seeds */}
        <rect x="12" y="10" width="1" height="1" fill="#fff"/>
        <rect x="15" y="9" width="1" height="1" fill="#fff"/>
        <rect x="18" y="11" width="1" height="1" fill="#fff"/>
        {/* Cheese */}
        <rect x="6" y="18" width="20" height="2" fill="#facc15"/>
        <rect x="8" y="20" width="2" height="2" fill="#facc15"/>
        <rect x="22" y="20" width="2" height="2" fill="#facc15"/>
        {/* Patty Blob */}
        <rect x="6" y="20" width="20" height="6" fill="#78350f"/>
        {/* Bottom Bun */}
        <rect x="8" y="26" width="16" height="4" fill="#f59e0b"/>
        
        {/* Evil Eyes on patty */}
        <rect x="10" y="22" width="3" height="2" fill="#ef4444"/>
        <rect x="19" y="22" width="3" height="2" fill="#ef4444"/>
      </svg>
    )
  }
  
  // Lvl 1-4: The Slacker (Procrastination) 
  return (
    <svg viewBox="0 0 32 32" className={`w-full h-full pixelated ${className}`}>
      {/* Slouching body */}
      <rect x="8" y="14" width="16" height="12" fill="#7c2d12"/>
      {/* Head */}
      <rect x="10" y="6" width="10" height="10" fill="#fca5a5"/>
      {/* Half closed Eyes */}
      <rect x="12" y="10" width="2" height="1" fill="#111"/>
      <rect x="16" y="10" width="2" height="1" fill="#111"/>
      {/* Open mouth */}
      <rect x="14" y="13" width="2" height="2" fill="#111"/>
      {/* Phone / Device emitting light */}
      <rect x="16" y="18" width="6" height="8" fill="#1f2937"/>
      <rect x="17" y="19" width="4" height="5" fill="#60a5fa"/>
      {/* Zzz */}
      <text x="24" y="12" fill="#9ca3af" fontSize="4" fontFamily="monospace">Z</text>
    </svg>
  );
};
