import React from 'react';
import { useRestaurantState, useRestaurantDispatch } from '../context/RestaurantContext';
import KitchenTicket from './KitchenTicket';
import { ChefHat, ClipboardList, UtensilsCrossed } from 'lucide-react';

/**
 * ============================================================================
 * COMPONENT: KitchenDisplay
 * ============================================================================
 * 
 * WHAT IS THIS COMPONENT?
 * The "Kitchen KDS Display Board" acts as the live wall monitor for the cooking
 * chefs in the kitchen. It has two main workspaces:
 * 
 * 1. BULK PREP LOG (Left Column):
 *    Chefs don't just cook table-by-table; they cook in bulk! If Table 1 wants 2
 *    porottas and Table 3 wants 3 porottas, this left panel aggregates the data 
 *    using a `.reduce()` function to show the chef: "Total Kerala Porottas: 5".
 *    It groups them by name and custom chef modifiers so they can see all notes.
 * 
 * 2. TICKET TIMELINE (Right Column):
 *    Horizontal scrollable container displaying individual tickets in the order 
 *    they were sent. Each card represents a table and contains an active stopwatch.
 */
export default function KitchenDisplay() {
  // Read our global state to access cooking tickets and tables
  const state = useRestaurantState();
  // Get our dispatch trigger to clear active tickets
  const dispatch = useRestaurantDispatch();

  // Filter all active tickets so we ONLY show the ones currently being prepared ('cooking')
  const activeTickets = state.tickets.filter(ticket => ticket.status === 'cooking');

  /**
   * THE CHEF PREP AGGREGATOR:
   * This is a powerful Javascript routine. It loops through all cooking tickets
   * and builds a single consolidated summary object:
   * e.g., { 'Malabar Chicken Biryani-no spice': { name: '...', quantity: 4, modifier: 'no spice' } }
   */
  const chefPrepSummary = activeTickets.reduce((summary, ticket) => {
    ticket.items.forEach(item => {
      // Create a unique key using the item name and chef modifier to keep variations separated
      const key = `${item.name}-${item.modifier || ''}`;
      
      if (summary[key]) {
        // If this item variation is already tracked in our summary, add the new ticket's quantity to the running total
        summary[key].quantity += item.quantity;
      } else {
        // First time seeing this item variation! Create a new record in our summary
        summary[key] = {
          name: item.name,
          modifier: item.modifier || '',
          quantity: item.quantity
        };
      }
    });
    return summary;
  }, {});

  // Extract the aggregated object values into a flat list array we can easily map over in React
  const prepItems = Object.values(chefPrepSummary);

  /**
   * Action trigger dispatched when the chef clicks "Serve Order" on a ticket card.
   */
  const handleServeTicket = (ticketId) => {
    dispatch({
      type: 'SERVE_ITEM',
      payload: { ticketId }
    });
  };

  return (
    <div className="h-full flex flex-col animate-fade-in">
      
      {/* ------------------ KITCHEN KDS HEADER BANNER ------------------ */}
      <div className="mb-6 p-6 rounded-2xl bg-gradient-to-r from-amber-950 to-orange-950 border border-amber-900 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-in relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 rounded-xl bg-amber-800/40 border border-amber-700/50 text-amber-400 shadow-inner animate-float" style={{ animationDuration: '4.5s' }}>
            <UtensilsCrossed className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>Kitchen KDS Board</span>
              <span className="text-[10px] font-bold bg-amber-50/25 text-amber-400 border border-amber-500/30 px-2.5 py-0.5 rounded-full uppercase tracking-widest font-mono">
                Live Prep
              </span>
            </h2>
            <p className="text-xs text-amber-200/70 mt-1 font-medium">
              Real-time wall board for culinary staff, displaying active Malabar orders, modifiers, and prep summaries.
            </p>
          </div>
        </div>

        {/* Live Active Tickets Counter Tag */}
        <div className="self-start sm:self-center bg-amber-900/60 border border-amber-800/80 px-4 py-2 rounded-xl flex items-center gap-2.5 shadow-inner relative z-10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <span className="text-xs font-black text-white uppercase tracking-wider font-mono">
            {activeTickets.length} Active {activeTickets.length === 1 ? 'Ticket' : 'Tickets'}
          </span>
        </div>
      </div>

      {/* ------------------ MAIN KDS BOARD WORKSPACE ------------------ */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-4 gap-5 min-h-0 overflow-hidden">
        
        {/* PANEL 1: CONSOLIDATED INGREDIENTS/PREP VIEW (Left Column) */}
        <div className="xl:col-span-1 flex flex-col h-full bg-white rounded-2xl border border-stone-200 p-5 glass-panel min-h-0 shadow-sm">
          <div className="flex items-center gap-2 pb-4 border-b border-stone-200 mb-4 bg-stone-50/20">
            <ClipboardList className="h-4.5 w-4.5 text-amber-600" />
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Chef Prep Summary</h3>
          </div>

          <div className="flex-1 overflow-y-auto pr-1">
            {prepItems.length === 0 ? (
              // Empty State for Prep Log
              <div className="h-full flex flex-col items-center justify-center text-center p-4 opacity-50">
                <ChefHat className="h-9 w-9 text-stone-300 mb-2" />
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">No Items to Prep</span>
                <span className="text-[9px] text-stone-400 mt-0.5">Aggregates will appear once orders are dispatched.</span>
              </div>
            ) : (
              // List aggregated totals in high-contrast panels
              <div className="space-y-2.5">
                {prepItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col p-3 rounded-xl bg-stone-50 border border-stone-200/80 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-750 pr-3 leading-tight">{item.name}</span>
                      <span className="flex items-center justify-center min-w-8 h-8 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-sm font-extrabold font-mono shadow-sm">
                        {item.quantity}
                      </span>
                    </div>
                    {/* If there's a custom chef instruction attached, highlight it */}
                    {item.modifier && (
                      <div className="mt-1.5 px-2 py-0.5 bg-amber-500/5 border border-amber-200/70 rounded text-[10px] text-amber-850 font-bold flex items-center gap-1.5 w-fit">
                        <span className="h-1 w-1 rounded-full bg-amber-500" />
                        <span>Note: "{item.modifier}"</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* PANEL 2: INDIVIDUAL ACTIVE TICKETS TIMELINE (Right Columns) */}
        <div className="xl:col-span-3 flex flex-col h-full min-h-0">
          {activeTickets.length === 0 ? (
            // Empty KDS tickets wall board state
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-white border border-stone-200 rounded-2xl shadow-sm">
              <div className="p-4 rounded-full bg-stone-50 text-stone-300 mb-4 border border-stone-200">
                <ChefHat className="h-10 w-10" />
              </div>
              <h3 className="text-sm font-extrabold text-stone-500 uppercase tracking-widest">All Clear!</h3>
              <p className="text-xs text-stone-400 mt-1 max-w-xs leading-relaxed font-medium">
                There are no pending tickets in the kitchen. Walk around the dining room or take orders in Waiter POS.
              </p>
            </div>
          ) : (
            // Horizontal scrolling tray holding the ticket card components
            <div className="flex-1 overflow-x-auto overflow-y-hidden pb-1">
              <div className="flex gap-4 h-full min-w-max pr-4 select-none">
                {activeTickets.map(ticket => (
                  <div key={ticket.id} className="w-80 h-full flex-shrink-0">
                    <KitchenTicket ticket={ticket} onServe={handleServeTicket} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
