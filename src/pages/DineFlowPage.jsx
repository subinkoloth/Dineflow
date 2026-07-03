import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRestaurantState, useRestaurantDispatch } from '../context/RestaurantContext';
import WaiterPOS from '../components/WaiterPOS';
import KitchenDisplay from '../components/KitchenDisplay';
import BillingTerminal from '../components/BillingTerminal';
import { ChefHat, ShoppingBag, Landmark, RefreshCw, Layers } from 'lucide-react';

/**
 * ============================================================================
 * COMPONENT: DineFlowPage
 * ============================================================================
 * 
 * WHAT IS THIS COMPONENT?
 * The Master Layout Wrapper (Shell) of the entire application. It contains:
 * 1. Top branding header bar (showing system live synchronisation status).
 * 2. Left sidebar operations directory (navigation navigation drawer).
 * 3. Central active viewport that swap screens using a state variable (`activeTab`).
 * 
 * ANIMATION AND TRANSITIONS (Framer Motion):
 * Switching between modules (POS, KDS, Billing) is made extremely elegant and 
 * expensive-feeling by wrapping the active views in Framer Motion's `AnimatePresence`.
 * This smoothly fades and slides the old screen out and fades the new screen in,
 * creating a professional app shell transition.
 * 
 * OPERATIONAL RADAR (Sidebar Statistic Counters):
 * Beside each sidebar button, we compute live indicators in real-time:
 * - POS: Countsoccupied tables (tables with orders).
 * - KDS: Counts active orders currently being cooked in the kitchen.
 * - Billing: Counts active tables waiting for checkout (served or billing state).
 * This gives cashiers and managers birds-eye insight into restaurant throughput!
 */
export default function DineFlowPage() {
  // Swappable viewport keys: 'pos', 'kds', 'billing'
  const [activeTab, setActiveTab] = useState('pos'); 
  
  const state = useRestaurantState();
  const dispatch = useRestaurantDispatch();

  // Sidebar live operational counters
  const occupiedTablesCount = state.tables.filter(t => t.status !== 'available').length;
  const cookingTicketsCount = state.tickets.filter(t => t.status === 'cooking').length;
  const billingTicketsCount = state.tables.filter(t => t.status === 'billing' || t.status === 'served').length;

  /**
   * Hard wipe routine. Wipes active order carts and resets the localStorage disk.
   */
  const handleResetSystem = () => {
    state.tables.forEach(t => {
      dispatch({ type: 'CLEAR_TABLE', payload: { tableId: t.id } });
    });
    localStorage.removeItem('dineflow_state'); // Clear browser storage persistence
  };

  // Framer Motion layout transition variants (slide and fade settings)
  const tabVariants = {
    initial: { opacity: 0, x: 12 },
    animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' } },
    exit: { opacity: 0, x: -12, transition: { duration: 0.2, ease: 'easeIn' } }
  };

  return (
    <div className="min-h-screen bg-stone-50/40 flex flex-col font-sans select-none text-zinc-900 transition-colors duration-300">
      
      {/* ------------------ TOP BRAND BAR HEADER ------------------ */}
      <header className="h-16 border-b border-stone-200 bg-white/95 backdrop-blur px-6 flex items-center justify-between z-10 sticky top-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-md shadow-emerald-500/10">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-emerald-950 tracking-tight uppercase">DineFlow</h1>
              <span className="text-[9px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200 uppercase tracking-widest">
                Malabar Ed.
              </span>
            </div>
            <p className="text-[10px] text-stone-500 font-semibold tracking-wider uppercase mt-0.5">Kerala Fine Dining Operations</p>
          </div>
        </div>

        {/* Live Storage Health Badge */}
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] text-emerald-700 font-extrabold tracking-wider uppercase">Live Synced</span>
        </div>
      </header>

      {/* ------------------ CENTRAL WORKSPACE LAYOUT ------------------ */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0">
        
        {/* SIDEBAR NAVIGATION: DEEP GREEN ACCENT FOREST PALETTE */}
        <aside className="w-full md:w-64 bg-emerald-950 border-r border-emerald-900/40 p-5 flex flex-col justify-between shrink-0 gap-6 shadow-xl">
          <div className="space-y-6">
            
            {/* Nav sections header */}
            <div>
              <span className="text-[10px] text-emerald-300/60 uppercase tracking-widest font-bold block mb-3.5">
                Operations Directory
              </span>
              <nav className="space-y-2">
                
                {/* 1. Waiter POS Tab Trigger */}
                <button
                  onClick={() => setActiveTab('pos')}
                  className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all duration-300 cursor-pointer group ${
                    activeTab === 'pos'
                      ? 'bg-white/12 border-white/30 text-white font-black shadow-md border-l-4 border-l-emerald-400 shadow-emerald-950/40 translate-x-1'
                      : 'bg-transparent border-stone-200/0 hover:border-white/10 text-emerald-100/80 hover:text-white hover:bg-white/6'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ShoppingBag className={`h-4.5 w-4.5 transition-all duration-300 ${activeTab === 'pos' ? 'text-emerald-300 scale-110' : 'text-emerald-400 group-hover:text-white group-hover:scale-105'}`} />
                    <span className="text-xs uppercase tracking-wider font-extrabold">Waiter Board</span>
                  </div>
                  {/* Occupied tables badge */}
                  {occupiedTablesCount > 0 && (
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-md bg-emerald-500 text-white border border-emerald-400/30 animate-pulse shadow-sm">
                      {occupiedTablesCount}
                    </span>
                  )}
                </button>

                {/* 2. Kitchen KDS Tab Trigger */}
                <button
                  onClick={() => setActiveTab('kds')}
                  className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all duration-300 cursor-pointer group ${
                    activeTab === 'kds'
                      ? 'bg-white/12 border-white/30 text-white font-black shadow-md border-l-4 border-l-amber-400 shadow-emerald-950/40 translate-x-1'
                      : 'bg-transparent border-stone-200/0 hover:border-white/10 text-emerald-100/80 hover:text-white hover:bg-white/6'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ChefHat className={`h-4.5 w-4.5 transition-all duration-300 ${activeTab === 'kds' ? 'text-amber-300 scale-110' : 'text-amber-400 group-hover:text-white group-hover:scale-105'} animate-pulse`} />
                    <span className="text-xs uppercase tracking-wider font-extrabold">Kitchen Board</span>
                  </div>
                  {/* Cooking orders counter */}
                  {cookingTicketsCount > 0 && (
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-md bg-amber-500 text-stone-950 font-extrabold animate-pulse shadow-sm border border-amber-400/20">
                      {cookingTicketsCount}
                    </span>
                  )}
                </button>

                {/* 3. Cashier Terminal Tab Trigger */}
                <button
                  onClick={() => setActiveTab('billing')}
                  className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all duration-300 cursor-pointer group ${
                    activeTab === 'billing'
                      ? 'bg-white/12 border-white/30 text-white font-black shadow-md border-l-4 border-l-rose-450 shadow-emerald-950/40 translate-x-1'
                      : 'bg-transparent border-stone-200/0 hover:border-white/10 text-emerald-100/80 hover:text-white hover:bg-white/6'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Landmark className={`h-4.5 w-4.5 transition-all duration-300 ${activeTab === 'billing' ? 'text-rose-350 scale-110' : 'text-rose-400 group-hover:text-white group-hover:scale-105'}`} />
                    <span className="text-xs uppercase tracking-wider font-extrabold">Cashier Terminal</span>
                  </div>
                  {/* Billing invoices counter */}
                  {billingTicketsCount > 0 && (
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-md bg-rose-500 text-white border border-rose-400/20 shadow-sm animate-pulse">
                      {billingTicketsCount}
                    </span>
                  )}
                </button>

              </nav>
            </div>
          </div>

          {/* Hard reset operational sync triggers */}
          <div className="pt-4 border-t border-emerald-900/60">
            <button
              onClick={handleResetSystem}
              className="w-full py-2.5 rounded-xl border border-emerald-900 bg-emerald-950/40 hover:bg-emerald-900/20 text-[10px] uppercase tracking-wider font-extrabold text-emerald-300/50 hover:text-emerald-100 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reset Operations</span>
            </button>
          </div>
        </aside>

        {/* ACTIVE CANVAS VIEWPORT (Ivory Cream Canvas) */}
        <main className="flex-1 bg-stone-100/40 p-6 min-h-0 overflow-y-auto">
          {/* Handles smooth layout swaps */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={tabVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="h-full min-h-0"
            >
              {activeTab === 'pos' && <WaiterPOS />}
              {activeTab === 'kds' && <KitchenDisplay />}
              {activeTab === 'billing' && <BillingTerminal />}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>
    </div>
  );
}
