import React from 'react';
import { Users, RotateCw, CheckCircle2, DollarSign, PlusCircle } from 'lucide-react';

/**
 * ============================================================================
 * COMPONENT: TableGrid (Memoised)
 * ============================================================================
 * 
 * WHAT IS THIS COMPONENT?
 * The "Table Grid" displays the live layout of the restaurant's 12 dining tables.
 * Each table card changes colors, icons, and border highlights depending on 
 * its current status in the system.
 * 
 * THE COLOR CODING STATUS SYSTEM:
 * - 🟢 Available (Green): Table is free. Waiters can click to seat guests and start ordering.
 * - 🔵 Ordering (Blue): Guest is seated. Waiters are actively selecting dishes and writing notes.
 * - 🟡 Cooking (Amber): Order has been sent to KDS. Chefs are preparing the meal. (Spins a loader)
 * - 🟣 Served (Violet): Food has been cooked and placed on the table. Guests are dining.
 * - 🔴 Billing (Rose): Guests are ready to pay. Table is queued at the Cashier Terminal. (Bounces a dollar sign)
 * 
 * RENDERING OPTIMIZATIONS (React.memo):
 * We wrap the TableGrid in `React.memo` to ensure it only re-renders if the list 
 * of `tables` actually changes. This prevents massive UI lag when the waiter is 
 * switching tabs in the POS or typing notes.
 */
const TableGrid = React.memo(({ tables, onSelectTable }) => {
  
  /**
   * Helper function that returns the exact Tailwind styling classes, 
   * badge text, and outline rings based on a table's operational state.
   */
  const getStatusStyles = (status) => {
    switch (status) {
      case 'available':
        return {
          border: 'border-emerald-250 bg-emerald-50/40 hover:border-emerald-550 hover:bg-emerald-50/70 animate-glow-emerald',
          indicator: 'bg-emerald-600 shadow-[0_0_6px_rgba(5,150,105,0.2)]',
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          ring: 'ring-1 ring-emerald-500/20',
          text: 'text-emerald-700',
          label: 'Available'
        };
      case 'ordering':
        return {
          border: 'border-sky-250 bg-sky-50/40 hover:border-sky-550 hover:bg-sky-50/70',
          indicator: 'bg-sky-600 shadow-[0_0_6px_rgba(2,132,199,0.2)]',
          badge: 'bg-sky-100 text-sky-850 border-sky-200',
          ring: 'ring-1 ring-sky-500/20',
          text: 'text-sky-700',
          label: 'Ordering'
        };
      case 'cooking':
        return {
          border: 'border-amber-250 bg-amber-50/40 hover:border-amber-550 hover:bg-amber-50/70 animate-glow-amber',
          indicator: 'bg-amber-600 shadow-[0_0_8px_rgba(217,119,6,0.3)] animate-ping', // Pulsing warning indicator
          badge: 'bg-amber-100 text-amber-850 border-amber-200',
          ring: 'ring-1 ring-amber-500/30',
          text: 'text-amber-800',
          label: 'Cooking'
        };
      case 'served':
        return {
          border: 'border-violet-250 bg-violet-50/40 hover:border-violet-550 hover:bg-violet-50/70',
          indicator: 'bg-violet-600 shadow-[0_0_6px_rgba(124,58,237,0.2)]',
          badge: 'bg-violet-100 text-violet-850 border-violet-200',
          ring: 'ring-1 ring-violet-500/25',
          text: 'text-violet-750',
          label: 'Served'
        };
      case 'billing':
        return {
          border: 'border-rose-250 bg-rose-50/40 hover:border-rose-550 hover:bg-rose-50/70 animate-glow-rose',
          indicator: 'bg-rose-600 shadow-[0_0_10px_rgba(225,29,72,0.45)] animate-pulse',
          badge: 'bg-rose-100 text-rose-850 border-rose-200',
          ring: 'ring-1 ring-rose-500/30',
          text: 'text-rose-700',
          label: 'Billing'
        };
      default:
        return {
          border: 'border-stone-200 bg-stone-50',
          indicator: 'bg-stone-500',
          badge: 'bg-stone-100 text-stone-700',
          ring: '',
          text: 'text-stone-700',
          label: 'Unknown'
        };
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {tables.map((table) => {
        // Resolve styles and compute quantities
        const styles = getStatusStyles(table.status);
        const totalItemsCount = table.orderItems.reduce((acc, curr) => acc + curr.quantity, 0);

        return (
          <button
            key={table.id}
            onClick={() => onSelectTable(table)}
            className={`group text-left relative flex flex-col justify-between p-4 rounded-xl glass-panel transition-all duration-300 transform hover:scale-[1.02] hover:shadow-md cursor-pointer ${styles.border}`}
          >
            {/* Status Dot Indicator in the top-right corner of each card */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <span className="text-[10px] text-stone-500 font-bold tracking-wider uppercase hidden sm:inline">
                {styles.label}
              </span>
              <span className={`h-2.5 w-2.5 rounded-full ${styles.indicator}`} />
            </div>

            {/* Table Details: Name & Seat Count */}
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`text-base font-extrabold tracking-tight text-stone-900 group-hover:${styles.text} transition-colors`}>
                  {table.name}
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs text-stone-500">
                <Users className="h-3.5 w-3.5 text-stone-400" />
                <span>{table.seats} Seats</span>
              </div>
            </div>

            {/* Table footer summarizing items inside their cart */}
            <div className="mt-8 pt-3 border-t border-stone-200/80 flex items-center justify-between w-full">
              {totalItemsCount > 0 ? (
                <div className="flex flex-col">
                  <span className="text-[9px] text-stone-400 uppercase tracking-widest font-extrabold">Active Cart</span>
                  <span className="text-xs font-bold text-stone-700">
                    {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
                  </span>
                </div>
              ) : (
                // Prompt to start taking orders
                <span className="text-xs text-stone-400 flex items-center gap-1">
                  <PlusCircle className="h-3.5 w-3.5 text-stone-300" />
                  <span className="font-semibold">Start Order</span>
                </span>
              )}

              {/* Status Specific Icon (Loading spin for cooking, bounce dollar for billing checkout) */}
              <div className="flex items-center justify-center rounded-lg p-1">
                {table.status === 'cooking' && (
                  <RotateCw className="h-4 w-4 text-amber-600 animate-spin" style={{ animationDuration: '4s' }} />
                )}
                {table.status === 'served' && (
                  <CheckCircle2 className="h-4 w-4 text-violet-650" />
                )}
                {table.status === 'billing' && (
                  <DollarSign className="h-4 w-4 text-rose-600 animate-bounce" />
                )}
              </div>
            </div>

            {/* Double outer ring accent visible during hovering states */}
            <div className={`absolute inset-0 rounded-xl transition-opacity duration-300 opacity-0 group-hover:opacity-100 pointer-events-none ${styles.ring}`} />
          </button>
        );
      })}
    </div>
  );
});

// Set component display name
TableGrid.displayName = 'TableGrid';

export default TableGrid;
