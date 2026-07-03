import React, { useState, useCallback } from 'react';
import { useRestaurantState, useRestaurantDispatch } from '../context/RestaurantContext';
import TableGrid from './TableGrid';
import MenuCard from './MenuCard';
import OrderSummary from './OrderSummary';
import { ChefHat, CreditCard, Clock, CheckCircle2, ShoppingBag, Plus } from 'lucide-react';

/**
 * ============================================================================
 * COMPONENT: WaiterPOS
 * ============================================================================
 * 
 * WHAT IS THIS COMPONENT?
 * The "Waiter POS Terminal" is the waiter's primary workspace. Here, they can:
 * 1. View the entire restaurant floor layout (Table Grid).
 * 2. Select any table to open its active order.
 * 3. Add mouth-watering dishes, edit quantities, and write Chef Notes.
 * 4. Dispatch tickets directly to the kitchen (KDS) or push orders to billing.
 * 
 * PERFORMANCE OPTIMIZATIONS (WHY IS IT FAST?):
 * In a busy restaurant, POS screens must be lightning-fast. A tiny stutter is
 * annoying. We use React's `useCallback` hook for ALL our action triggers
 * (like handleAddItem, handleUpdateQuantity, handleSendToKitchen).
 * 
 * By caching these function references, we prevent child components (like TableGrid 
 * and MenuCard) from re-rendering unless they absolutely have to.
 */
export default function WaiterPOS() {
  // Read our global restaurant state (e.g. table array, active tickets)
  const state = useRestaurantState();
  // Get our dispatch trigger function to push updates to the state machine
  const dispatch = useRestaurantDispatch();

  // Track which table the waiter is currently viewing/ordering for
  const [selectedTableId, setSelectedTableId] = useState(null);

  // Find the exact table object that matches the waiter's selection
  const activeTable = state.tables.find(t => t.id === selectedTableId);

  /**
   * 1. SELECT TABLE TRIGGER
   * Waiter clicks a table card in the grid map.
   */
  const handleSelectTable = useCallback((table) => {
    setSelectedTableId(table.id);

    // If the table is empty and free ('available'), automatically transition its status 
    // to 'ordering' so the waiter is presented with the menu immediately.
    if (table.status === 'available') {
      dispatch({ type: 'OPEN_TABLE', payload: { tableId: table.id } });
    }
  }, [dispatch]);

  /**
   * 2. ADD ITEM TRIGGER
   * Waiter clicks "Add" on a menu card.
   */
  const handleAddItem = useCallback((item) => {
    if (selectedTableId) {
      dispatch({
        type: 'ADD_TO_ORDER',
        payload: { tableId: selectedTableId, item }
      });
    }
  }, [selectedTableId, dispatch]);

  /**
   * 3. DELETE ITEM TRIGGER
   * Waiter clicks the trash can next to an item in the cart.
   */
  const handleRemoveItem = useCallback((itemId) => {
    if (selectedTableId) {
      dispatch({
        type: 'REMOVE_FROM_ORDER',
        payload: { tableId: selectedTableId, itemId }
      });
    }
  }, [selectedTableId, dispatch]);

  /**
   * 4. ADJUST QUANTITY TRIGGER
   * Waiter clicks "+" or "-" inside the cart summary.
   */
  const handleUpdateQuantity = useCallback((itemId, delta) => {
    if (selectedTableId) {
      dispatch({
        type: 'UPDATE_QUANTITY',
        payload: { tableId: selectedTableId, itemId, delta }
      });
    }
  }, [selectedTableId, dispatch]);

  /**
   * 5. SET CHEF NOTE (INLINE MODIFIER)
   * Waiter types special cooking requests directly in the cart item input.
   */
  const handleSetModifier = useCallback((itemId, modifier) => {
    if (selectedTableId) {
      dispatch({
        type: 'SET_MODIFIER',
        payload: { tableId: selectedTableId, itemId, modifier }
      });
    }
  }, [selectedTableId, dispatch]);

  /**
   * 6. SEND DISPATCH TO KITCHEN
   * Waiter clicks the green "Send to Kitchen" button once the guest is ready.
   */
  const handleSendToKitchen = useCallback(() => {
    if (selectedTableId) {
      dispatch({
        type: 'SEND_TO_KITCHEN',
        payload: { tableId: selectedTableId }
      });
      // De-select the table to return back to the birds-eye floor map automatically
      setSelectedTableId(null);
    }
  }, [selectedTableId, dispatch]);

  /**
   * 7. QUEUE FOR BILLING
   * Waiter clicks "Send to Cashier" once the guests ask for the check.
   */
  const handleProcessBilling = useCallback(() => {
    if (selectedTableId) {
      dispatch({
        type: 'PROCESS_BILLING',
        payload: { tableId: selectedTableId }
      });
      setSelectedTableId(null);
    }
  }, [selectedTableId, dispatch]);

  /**
   * 8. CANCEL ORDER / BACK BUTTON
   * If the waiter clicks back and has not added any items, reset the table status back to available.
   */
  const handleCancelOrder = useCallback(() => {
    if (activeTable && activeTable.orderItems.length === 0 && activeTable.status === 'ordering') {
      dispatch({ type: 'CLEAR_TABLE', payload: { tableId: selectedTableId } });
    }
    setSelectedTableId(null);
  }, [selectedTableId, activeTable, dispatch]);

  /**
   * 9. EDIT ACTIVE TABLE (ADD MORE ITEMS)
   * If guests want extra plates of porotta while their food is already cooking.
   */
  const handleEditActiveTable = useCallback(() => {
    if (selectedTableId) {
      dispatch({ type: 'OPEN_TABLE', payload: { tableId: selectedTableId } });
    }
  }, [selectedTableId, dispatch]);

  return (
    <div className="h-full flex flex-col animate-fade-in">

      {/* ------------------ PREMIUM HEADER BANNER ------------------ */}
      <div className="mb-6 p-6 rounded-2xl bg-gradient-to-r from-emerald-950 to-emerald-900 border border-emerald-900 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-in relative overflow-hidden">
        {/* Animated decorative background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 rounded-xl bg-emerald-800/40 border border-emerald-700/50 text-emerald-400 shadow-inner animate-float" style={{ animationDuration: '4s' }}>
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>Waiter POS Terminal</span>
              <span className="text-[10px] font-bold bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full uppercase tracking-widest font-mono">
                Order Hub
              </span>
            </h2>
            <p className="text-xs text-emerald-200/70 mt-1 font-medium">
              Reserve active tables, take customer orders, and dispatch tickets directly to KDS.
            </p>
          </div>
        </div>

        {/* Dynamic header status tag showing the current table detail */}
        {activeTable && (
          <div className="self-start sm:self-center flex items-center gap-2.5 bg-emerald-900/60 border border-emerald-800/80 px-4 py-2 rounded-xl shadow-inner animate-fade-in relative z-10">
            <span className="text-xs text-emerald-300/75 font-semibold">Active:</span>
            <span className="text-xs font-black text-white uppercase tracking-wider">{activeTable.name}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[9.5px] text-emerald-350 font-extrabold uppercase tracking-widest font-mono">{activeTable.seats} Seats</span>
          </div>
        )}
      </div>

      {/* ------------------ ACTIVE INTERACTION WORKSPACE ------------------ */}
      <div className="flex-1 min-h-0">

        {/* VIEW 1: TABLE GRID SELECTOR (No active table, or table is free) */}
        {!activeTable || activeTable.status === 'available' ? (
          <div className="h-full overflow-y-auto pr-1">
            <TableGrid tables={state.tables} onSelectTable={handleSelectTable} />
          </div>
        ) :

          // VIEW 2: ACTIVE MENU & CART WRAPPERS (Waiters are selecting food items)
          activeTable.status === 'ordering' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full min-h-0">
              {/* The 60-item menu board filter */}
              <div className="lg:col-span-7 xl:col-span-8 min-h-0 h-full">
                <MenuCard onAddItem={handleAddItem} />
              </div>

              {/* The active order details panel containing live subtotals */}
              <div className="lg:col-span-5 xl:col-span-4 min-h-0 h-full">
                <OrderSummary
                  table={activeTable}
                  onUpdateQuantity={handleUpdateQuantity}
                  onRemoveItem={handleRemoveItem}
                  onSetModifier={handleSetModifier}
                  onSendToKitchen={handleSendToKitchen}
                  onCancel={handleCancelOrder}
                />
              </div>
            </div>
          ) :

            // VIEW 3: OPERATIONAL INFORMATION BOARDS (Items are already cooking, served, or in billing queue)
            (
              <div className="h-full flex items-center justify-center p-4">
                <div className="w-full max-w-xl p-8 rounded-2xl bg-white border border-stone-200 glass-panel flex flex-col items-center text-center shadow-lg">

                  {/* STATE 3A: Cooking in Kitchen */}
                  {activeTable.status === 'cooking' && (
                    <>
                      <div className="p-4 rounded-full bg-amber-50 border border-amber-200 text-amber-600 mb-5 animate-pulse-slow">
                        <Clock className="h-10 w-10" />
                      </div>
                      <h3 className="text-lg font-bold text-stone-900">Order in Kitchen</h3>
                      <p className="text-xs text-stone-500 max-w-sm mt-2 leading-relaxed font-medium">
                        {activeTable.name}'s Malabar order was dispatched to the Kitchen Display System (KDS).
                        The chefs are currently preparing the meal.
                      </p>
                    </>
                  )}

                  {/* STATE 3B: Meal Served! */}
                  {activeTable.status === 'served' && (
                    <>
                      <div className="p-4 rounded-full bg-violet-50 border border-violet-200 text-violet-750 mb-5">
                        <CheckCircle2 className="h-10 w-10 animate-bounce" />
                      </div>
                      <h3 className="text-lg font-bold text-stone-900">Meal Served!</h3>
                      <p className="text-xs text-stone-500 max-w-sm mt-2 leading-relaxed font-medium">
                        All items from the kitchen have been served to {activeTable.name}.
                        Awaiting cashier checkout when the guests are ready to settle their invoice.
                      </p>
                    </>
                  )}

                  {/* STATE 3C: queued at Cashier Checkout */}
                  {activeTable.status === 'billing' && (
                    <>
                      <div className="p-4 rounded-full bg-rose-50 border border-rose-200 text-rose-600 mb-5 animate-pulse-slow">
                        <CreditCard className="h-10 w-10" />
                      </div>
                      <h3 className="text-lg font-bold text-stone-900">Billing Settlement</h3>
                      <p className="text-xs text-stone-500 max-w-sm mt-2 leading-relaxed font-medium">
                        {activeTable.name} is currently queued at the Cashier Billing Terminal.
                        Calculations are finalized, and receipt invoice is pending print settlement.
                      </p>
                    </>
                  )}

                  {/* ACTION DIALOGS BASED ON STATUS */}
                  <div className="mt-8 flex flex-col sm:flex-row gap-3 w-full max-w-md">
                    <button
                      onClick={() => setSelectedTableId(null)}
                      className="flex-1 py-2.5 rounded-xl border border-stone-250 bg-stone-50 hover:bg-stone-100 text-xs font-bold text-stone-650 hover:text-stone-900 transition cursor-pointer shadow-sm"
                    >
                      Back to Tables
                    </button>

                    {(activeTable.status === 'cooking' || activeTable.status === 'served') && (
                      <button
                        onClick={handleEditActiveTable}
                        className="flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 bg-sky-50 hover:bg-sky-500 text-sky-700 hover:text-white border border-sky-200 hover:border-sky-500 text-xs font-bold transition shadow-sm cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add More Items</span>
                      </button>
                    )}

                    {activeTable.status === 'served' && (
                      <button
                        onClick={handleProcessBilling}
                        className="flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-450 border border-rose-500/25 text-xs font-bold text-white transition shadow-md cursor-pointer"
                      >
                        <CreditCard className="h-4 w-4" />
                        <span>Send to Cashier</span>
                      </button>
                    )}
                  </div>

                  {/* ACTIVE FOOD LOG PREVIEW */}
                  <div className="mt-8 w-full border-t border-stone-200 pt-5 text-left">
                    <span className="text-[9.5px] text-stone-400 uppercase tracking-widest font-extrabold block mb-3">
                      Current Table Items
                    </span>
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {activeTable.orderItems.map((item) => (
                        <div key={item.id} className="flex justify-between items-center text-xs p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                          <div>
                            <span className="font-extrabold text-stone-900">{item.quantity}x</span>
                            <span className="text-stone-700 ml-2 font-medium">{item.name}</span>
                            {item.modifier && <span className="text-[10px] text-amber-700 block italic mt-0.5 font-semibold">"{item.modifier}"</span>}
                          </div>
                          <span className="font-mono text-stone-600 font-extrabold">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            )}
      </div>
    </div>
  );
}
