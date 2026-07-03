import React, { useState, useEffect, useRef } from 'react';
import { Clock, Check, AlertCircle } from 'lucide-react';

/**
 * ============================================================================
 * COMPONENT: KitchenTicket
 * ============================================================================
 * 
 * WHAT IS THIS COMPONENT?
 * A single cooking order card (ticket) on the KDS board representing a table.
 * It displays:
 * 1. Table identification (Table 1, Table 2).
 * 2. An active, real-time stopwatch.
 * 3. List of items ordered with quantities.
 * 4. High-contrast amber alert banners highlighting chef cooking instructions.
 * 
 * THE STOPWATCH TIMERS & MEMORY SAFETY:
 * In a professional kitchen, knowing how long a customer has been waiting is critical.
 * - We start a live browser interval (`setInterval`) inside a `useEffect` that 
 *   updates the elapsed seconds count every 1 second.
 * - MEMORY LEAK WARNING: If we don't clean up this interval when the ticket is 
 *   served, the browser will keep running the timer in the background, eventually 
 *   making the computer hot and sluggish.
 * - To solve this, we store the interval pointer inside `intervalRef.current` using 
 *   React's `useRef` hook. When the ticket unmounts (e.g., served), we trigger 
 *   `clearInterval(intervalRef.current)` to cleanly wipe the timer from browser memory!
 */
export default function KitchenTicket({ ticket, onServe }) {
  const { id, tableName, items, createdAt } = ticket;
  
  // Track how many seconds have elapsed since the ticket was placed
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  
  // Hold a reference pointer to our background stopwatch interval
  const intervalRef = useRef(null);

  // Initialize and run the stopwatch
  useEffect(() => {
    // Helper routine that compares active timestamp with current system clock
    const calculateElapsed = () => {
      const createdTime = new Date(createdAt).getTime();
      const diff = Math.floor((Date.now() - createdTime) / 1000);
      return Math.max(0, diff); // Never return negative numbers
    };

    // Set initial stopwatch reading immediately on mount
    setElapsedSeconds(calculateElapsed());

    // Start background ticking process
    intervalRef.current = setInterval(() => {
      setElapsedSeconds(calculateElapsed());
    }, 1000);

    // CLEANUP FUNCTION: Runs automatically when the component is removed/served
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current); // Kills background timer
      }
    };
  }, [createdAt]); // Re-runs if ticket timestamp is changed

  /**
   * Helper that formats raw seconds into MM:SS structure (e.g. 05:04)
   */
  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  /**
   * Color Coding based on ticket age:
   * - 🟢 Normal (<5 mins): Calm, quiet stone borders.
   * - 🟡 Warning (5 - 10 mins): Order is getting delayed. Glowing amber border.
   * - 🔴 Alert (>10 mins): Emergency delay! Pulsing red timer and alerts.
   */
  const getTimerStyles = (seconds) => {
    const mins = seconds / 60;
    
    // Critical Alert: Over 10 Minutes!
    if (mins >= 10) {
      return {
        badge: 'bg-rose-50 text-rose-750 border border-rose-250/80 animate-pulse',
        text: 'text-rose-700 font-extrabold',
        accent: 'border-rose-300 bg-rose-50/20 shadow-md shadow-rose-100',
        pulseDot: 'bg-rose-600 animate-ping'
      };
    }
    
    // Warning Alert: Over 5 Minutes!
    if (mins >= 5) {
      return {
        badge: 'bg-amber-50 text-amber-800 border border-amber-250/80',
        text: 'text-amber-800 font-extrabold',
        accent: 'border-amber-300 bg-amber-50/20 shadow-sm shadow-amber-50',
        pulseDot: 'bg-amber-500 animate-pulse'
      };
    }
    
    // Normal State: Freshly received ticket
    return {
      badge: 'bg-stone-105 text-stone-700 border border-stone-250/70',
      text: 'text-stone-700 font-bold',
      accent: 'border-stone-200 bg-white shadow-sm',
      pulseDot: 'bg-emerald-500'
    };
  };

  const timerStyles = getTimerStyles(elapsedSeconds);

  return (
    <div className={`flex flex-col rounded-2xl border transition-all duration-300 overflow-hidden h-full glass-panel ${timerStyles.accent}`}>
      
      {/* ------------------ TICKET HEADER (Table & Stopwatch) ------------------ */}
      <div className="p-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
        <div>
          <span className="text-[9.5px] text-stone-400 font-extrabold uppercase tracking-wider block">{id}</span>
          <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-tight">{tableName}</h3>
        </div>

        {/* Live Stopwatch Counter Display */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${timerStyles.badge}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${timerStyles.pulseDot}`} />
          <Clock className="h-3.5 w-3.5" />
          <span className={timerStyles.text}>{formatTime(elapsedSeconds)}</span>
        </div>
      </div>

      {/* ------------------ DISHES LIST ------------------ */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-white">
        {items.map((item, index) => (
          <div key={index} className="flex flex-col pb-3 border-b border-stone-100 last:border-b-0 last:pb-0">
            {/* Dish quantity badge and food name */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center h-5 w-5 rounded bg-stone-100 text-stone-750 text-xs font-mono font-extrabold border border-stone-200/60">
                  {item.quantity}
                </span>
                <span className="text-xs font-bold text-stone-850 tracking-tight">{item.name}</span>
              </div>
            </div>
            
            {/* HIGH-CONTRAST INLINE CHEF MODIFIER NOTE */}
            {item.modifier && (
              <div className="mt-2 ml-7 px-3 py-1.5 bg-amber-50 border border-amber-400 rounded-xl text-xs text-amber-950 font-black tracking-wide flex items-start gap-2 shadow-[0_2px_10px_-2px_rgba(245,158,11,0.2)] animate-pulse-slow">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5 animate-bounce" style={{ animationDuration: '3s' }} />
                <span>Instruction: <span className="underline decoration-amber-500 font-extrabold">"{item.modifier}"</span></span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ------------------ ACTION FOOTER: SERVE ORDER ------------------ */}
      <div className="p-4 bg-stone-50/50 border-t border-stone-200">
        <button
          onClick={() => onServe(id)}
          className="w-full py-2 rounded-xl flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 border border-emerald-500/25 text-xs font-bold text-white transition shadow-sm cursor-pointer"
        >
          <Check className="h-4 w-4" />
          <span>Serve Order</span>
        </button>
      </div>
    </div>
  );
}
