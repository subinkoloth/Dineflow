import React, { useState, useMemo } from 'react';
import { useRestaurantState, useRestaurantDispatch, COUPONS, MENU_ITEMS } from '../context/RestaurantContext';
import ThermalInvoice from './ThermalInvoice';
import { Landmark, Receipt, Plus, Minus, Trash2, Percent, ToggleLeft, ToggleRight, CreditCard, ChevronRight } from 'lucide-react';

/**
 * ============================================================================
 * COMPONENT: BillingTerminal
 * ============================================================================
 * 
 * WHAT IS THIS COMPONENT?
 * The "Cashier Billing Terminal" is where cashiers manage active table invoices, 
 * adjust items (edit mode), apply discount coupons, toggle service charges,
 * and settle payments with a simulated traditional paper thermal receipt.
 * 
 * THE MATHEMATICAL OPTIMIZATION (useMemo):
 * Calculating restaurant subtotals, taxes, and discounts is computationally intensive
 * if computed on every single keypress or cursor click. 
 * To solve this, we place all calculations inside a `useMemo` block.
 * 
 * React will cache the calculation results (Subtotal, Tax, Service Charge, 
 * Discount, Grand Total). It will ONLY re-calculate if:
 * 1. The items in the table's cart (`activeTable?.orderItems`) are changed.
 * 2. The active discount code (`activeTable?.discountCode`) changes.
 * 3. The service charge toggle (`activeTable?.serviceChargeEnabled`) flips.
 * If none of these variables change (e.g., if you merely click Edit Mode or open 
 * the print preview), React skips the calculations and immediately uses the cached 
 * values, keeping the app ultra-snappy!
 */
export default function BillingTerminal() {
  const state = useRestaurantState();
  const dispatch = useRestaurantDispatch();
  
  // Track which table invoice the cashier is currently settling
  const [selectedTableId, setSelectedTableId] = useState(null);
  // Show or hide the fixed pop-up overlay simulated receipt
  const [showThermalInvoice, setShowThermalInvoice] = useState(false);
  // Track whether the cashier is in "invoice editing mode" (can add/remove dishes)
  const [isEditing, setIsEditing] = useState(false);

  // Filter tables so we only display ones that actually have items in their order
  const billingTables = state.tables.filter(t => t.orderItems.length > 0);
  // Retrieve the selected table object
  const activeTable = state.tables.find(t => t.id === selectedTableId);

  /**
   * FINANCIAL CALCULATOR (Memoised)
   */
  const calculations = useMemo(() => {
    if (!activeTable) {
      return { subtotal: 0, tax: 0, serviceCharge: 0, discount: 0, grandTotal: 0, coupon: null };
    }

    // 1. Calculate raw Subtotal by multiplying price by quantity for each cart item
    const subtotal = activeTable.orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // 2. Find if the table has a discount coupon applied
    const coupon = COUPONS.find(c => c.code === activeTable.discountCode) || null;
    
    let discount = 0;
    if (coupon) {
      if (coupon.type === 'percent') {
        // Percentage Coupon (e.g., 10% off the subtotal)
        discount = (subtotal * coupon.value) / 100;
      } else if (coupon.type === 'fixed') {
        // Flat Rate Coupon (e.g., ₹50 off the bill)
        // Ensure discount never exceeds the actual subtotal
        discount = Math.min(subtotal, coupon.value);
      }
    }

    // 3. Compute taxable subtotal (Subtotal - Discount)
    const discountedSubtotal = Math.max(0, subtotal - discount);
    
    // 4. Calculate 5% GST (Tax) on the discounted subtotal
    const tax = discountedSubtotal * 0.05;
    
    // 5. Calculate 10% Service Charge if enabled by cashier
    const serviceCharge = activeTable.serviceChargeEnabled ? discountedSubtotal * 0.10 : 0;
    
    // 6. Final grand total
    const grandTotal = discountedSubtotal + tax + serviceCharge;

    return {
      subtotal,
      tax,
      serviceCharge,
      discount,
      grandTotal,
      coupon
    };
  }, [
    activeTable?.orderItems, 
    activeTable?.discountCode, 
    activeTable?.serviceChargeEnabled
  ]);

  /**
   * Dispatches applied discount code to context state
   */
  const handleApplyCoupon = (code) => {
    if (!activeTable) return;
    dispatch({
      type: 'APPLY_DISCOUNT',
      payload: { tableId: activeTable.id, code }
    });
  };

  /**
   * Dispatches active service charge flip state
   */
  const handleToggleServiceCharge = () => {
    if (!activeTable) return;
    dispatch({
      type: 'TOGGLE_SERVICE_CHARGE',
      payload: { tableId: activeTable.id }
    });
  };

  /**
   * Triggered once cashier clicks "Settle Table" inside receipt view.
   * Completely clears the table status back to available and closes overlay.
   */
  const handleCompleteSettlement = () => {
    if (!activeTable) return;
    dispatch({
      type: 'CLEAR_TABLE',
      payload: { tableId: activeTable.id }
    });
    setShowThermalInvoice(false);
    setSelectedTableId(null);
  };

  return (
    <div className="h-full flex flex-col animate-fade-in">
      
      {/* ------------------ CASHIER HEADER BANNER ------------------ */}
      <div className="mb-6 p-6 rounded-2xl bg-gradient-to-r from-rose-950 to-rose-900 border border-rose-900 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-in relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 rounded-xl bg-rose-800/40 border border-rose-700/50 text-rose-450 shadow-inner animate-float" style={{ animationDuration: '5s' }}>
            <Landmark className="h-6 w-6 text-rose-400" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>Cashier Billing Terminal</span>
              <span className="text-[10px] font-bold bg-rose-500/25 text-rose-400 border border-rose-500/30 px-2.5 py-0.5 rounded-full uppercase tracking-widest font-mono">
                Settlements
              </span>
            </h2>
            <p className="text-xs text-rose-200/70 mt-1 font-medium">
              Finalize guest calculations, apply discounts, toggle service charges, and print invoices.
            </p>
          </div>
        </div>
      </div>

      {/* ------------------ MAIN TERMINAL GRID ------------------ */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-0 overflow-hidden">
        
        {/* WORKSPACE 1: ACTIVE INVOICES COLUMN (Left) */}
        <div className="lg:col-span-4 flex flex-col h-full bg-white rounded-2xl border border-stone-200 p-5 glass-panel min-h-0 shadow-sm">
          <div className="flex items-center gap-2 pb-4 border-b border-stone-200 mb-4 bg-stone-50/20">
            <Receipt className="h-4.5 w-4.5 text-rose-600" />
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Active Invoices</h3>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
            {billingTables.length === 0 ? (
              // Empty Invoices state
              <div className="h-full flex flex-col items-center justify-center text-center p-6 opacity-50">
                <Receipt className="h-8 w-8 text-stone-300 mb-2" />
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">No Active Invoices</span>
                <span className="text-[9px] text-stone-400 mt-0.5">All tables are unoccupied or currently ordering.</span>
              </div>
            ) : (
              // Active invoices list
              billingTables.map((table) => {
                const totalItems = table.orderItems.reduce((acc, curr) => acc + curr.quantity, 0);
                const isSelected = table.id === selectedTableId;
                
                // Color badges depending on table phase
                const statusColors = {
                  cooking: 'text-amber-800 bg-amber-50 border-amber-200',
                  served: 'text-violet-850 bg-violet-50 border-violet-200',
                  billing: 'text-rose-750 bg-rose-50 border-rose-350 animate-pulse',
                  ordering: 'text-sky-750 bg-sky-50 border-sky-200'
                };

                return (
                  <button
                    key={table.id}
                    onClick={() => {
                      setSelectedTableId(table.id);
                      setShowThermalInvoice(false);
                      setIsEditing(false); // Reset edit state when switching tables
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all duration-200 cursor-pointer shadow-sm ${
                      isSelected
                        ? 'bg-stone-50 border-rose-500/60 shadow-sm'
                        : 'bg-white border-stone-200 hover:bg-stone-50/50 hover:border-stone-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-stone-900">{table.name}</span>
                        <span className={`text-[8.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${statusColors[table.status]}`}>
                          {table.status}
                        </span>
                      </div>
                      <span className="text-[10px] text-stone-400 block mt-1.5 font-medium">
                        {totalItems} {totalItems === 1 ? 'item' : 'items'} in order
                      </span>
                    </div>

                    <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${
                      isSelected ? 'text-rose-500 translate-x-1' : 'text-stone-400'
                    }`} />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* WORKSPACE 2: CALCULATOR DETAILS PANEL (Right) */}
        <div className="lg:col-span-8 flex flex-col h-full">
          {!activeTable ? (
            // No Table Selected Empty State
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-white border border-stone-200 rounded-2xl shadow-sm">
              <div className="p-4 rounded-full bg-stone-50 text-stone-300 mb-4 border border-stone-200">
                <Receipt className="h-10 w-10 animate-pulse-slow" />
              </div>
              <h3 className="text-sm font-extrabold text-stone-500 uppercase tracking-widest">Select an Invoice</h3>
              <p className="text-xs text-stone-400 mt-1 max-w-xs leading-relaxed font-medium">
                Click on any active table invoice on the left to load its pricing calculations, apply discount coupons, and checkout.
              </p>
            </div>
          ) : (
            // Table Selected Workspace
            <div className="flex-1 flex flex-col bg-white border border-stone-200 rounded-2xl p-6 glass-panel overflow-hidden shadow-sm">
              
              {/* Table details bar */}
              <div className="flex items-center justify-between pb-4 border-b border-stone-200 mb-5 bg-stone-50/15">
                <div>
                  <h3 className="text-base font-extrabold text-stone-900">{activeTable.name} Settle Workspace</h3>
                  <span className="text-[10px] text-stone-400 font-bold block mt-0.5 uppercase tracking-wider">
                    {activeTable.orderItems.length} items ordered
                  </span>
                </div>
                {activeTable.status !== 'served' && activeTable.status !== 'billing' && (
                  <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-1.5 shadow-sm">
                    <span className="h-1 w-1 rounded-full bg-amber-500 animate-ping" />
                    <span>Still Cooking</span>
                  </span>
                )}
              </div>

              {/* Items Breakdown list & Discounts selection */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 min-h-0 overflow-hidden mb-6">
                
                {/* Column A: Itemized list (supports editing) */}
                <div className="flex flex-col h-full min-h-0">
                  <div className="flex items-center justify-between mb-3 bg-stone-50/10 py-1">
                    <span className="text-[10px] text-stone-400 uppercase tracking-widest font-extrabold">Itemized Details</span>
                    
                    {/* Invoice Edit Mode Toggle */}
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className={`text-[9.5px] font-bold px-2.5 py-1 rounded-lg transition border cursor-pointer ${
                        isEditing
                          ? 'bg-rose-50 border-rose-300 text-rose-750 hover:bg-rose-100/60 shadow-sm shadow-rose-100'
                          : 'bg-stone-105 border-stone-250 text-stone-650 hover:bg-stone-200 hover:text-stone-900'
                      }`}
                    >
                      {isEditing ? 'Done' : 'Edit Invoice'}
                    </button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto pr-1 space-y-2">
                    {activeTable.orderItems.map((item) => (
                      <div key={item.id} className="flex flex-col p-3 rounded-xl bg-stone-50 border border-stone-200/80 shadow-sm gap-2">
                        <div className="flex justify-between items-center text-xs">
                          <div className="flex-1 pr-3">
                            <span className="font-bold text-stone-900">{item.name}</span>
                            <span className="text-[10px] text-stone-500 font-mono block mt-0.5">₹{item.price} each</span>
                          </div>
                          
                          {/* Quantities Controls (visible ONLY in edit mode) */}
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-lg p-0.5">
                                <button
                                  onClick={() => dispatch({ type: 'UPDATE_QUANTITY', payload: { tableId: activeTable.id, itemId: item.id, delta: -1 } })}
                                  className="p-0.5 text-stone-500 hover:text-stone-900 transition hover:bg-stone-100 rounded cursor-pointer"
                                >
                                  <Minus className="h-2.5 w-2.5" />
                                </button>
                                <span className="text-xs font-extrabold text-stone-850 w-3.5 text-center font-mono">{item.quantity}</span>
                                <button
                                  onClick={() => dispatch({ type: 'ADD_TO_ORDER', payload: { tableId: activeTable.id, item } })}
                                  className="p-0.5 text-stone-500 hover:text-stone-900 transition hover:bg-stone-100 rounded cursor-pointer"
                                >
                                  <Plus className="h-2.5 w-2.5" />
                                </button>
                              </div>

                              {/* Delete button */}
                              <button
                                onClick={() => dispatch({ type: 'REMOVE_FROM_ORDER', payload: { tableId: activeTable.id, itemId: item.id } })}
                                className="p-1 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            // Read-Only view of items
                            <div className="flex items-center gap-2.5">
                              <span className="font-extrabold text-stone-750 bg-stone-150 px-1.5 py-0.5 rounded text-[10px] border border-stone-250/50">
                                {item.quantity}x
                              </span>
                              <span className="font-mono text-sky-750 font-extrabold">₹{item.price * item.quantity}</span>
                            </div>
                          )}
                        </div>

                        {/* Modifiers (Instruction Note) - Hidden during edit mode for visual cleanliness */}
                        {!isEditing && item.modifier && (
                          <div className="mt-1 px-2 py-0.5 bg-amber-500/5 border border-amber-200/60 rounded text-[9.5px] text-amber-850 font-bold flex items-center gap-1.5 w-fit">
                            <span className="h-1 w-1 rounded-full bg-amber-500" />
                            <span>Instruction: "{item.modifier}"</span>
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Add Dish Dropdown Selector (visible ONLY in edit mode) */}
                    {isEditing && (
                      <div className="mt-3.5 p-3 rounded-xl border border-dashed border-stone-300 bg-stone-50/50 flex flex-col gap-2 animate-fade-in">
                        <span className="text-[9.5px] text-stone-500 font-extrabold uppercase tracking-widest">Add Item to Invoice</span>
                        <select
                          onChange={(e) => {
                            const selectedId = e.target.value;
                            if (selectedId) {
                              const dish = MENU_ITEMS.find(m => m.id === selectedId);
                              if (dish) {
                                dispatch({ type: 'ADD_TO_ORDER', payload: { tableId: activeTable.id, item: dish } });
                              }
                              e.target.value = ''; // Reset select tag
                            }
                          }}
                          className="w-full p-2 bg-white border border-stone-200 rounded-lg text-xs font-bold text-stone-750 focus:outline-none focus:border-sky-500 cursor-pointer"
                        >
                          <option value="">-- Add New Dish --</option>
                          {MENU_ITEMS.map((menuItem) => (
                            <option key={menuItem.id} value={menuItem.id}>
                              {menuItem.name} (₹{menuItem.price})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {/* Column B: Financial adjustments */}
                <div className="space-y-6 overflow-y-auto pr-1">
                  
                  {/* Coupon Codes list */}
                  <div>
                    <span className="text-[10px] text-stone-400 uppercase tracking-widest font-extrabold block mb-3.5">
                      Apply Discount Coupon
                    </span>
                    <div className="grid grid-cols-1 gap-2.5">
                      {COUPONS.map((coupon) => {
                        const isApplied = activeTable.discountCode === coupon.code;
                        return (
                          <button
                            key={coupon.code}
                            onClick={() => handleApplyCoupon(isApplied ? '' : coupon.code)} // Toggles coupon on/off
                            className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all duration-200 shadow-sm cursor-pointer ${
                              isApplied
                                ? 'bg-emerald-50 border-emerald-350 text-emerald-800 font-extrabold' // Active coupon green highlight
                                : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100/60 hover:border-stone-300'
                            }`}
                          >
                            <div className="flex items-center gap-2 text-xs">
                              <Percent className="h-3.5 w-3.5 text-stone-400" />
                              <div className="text-left font-medium">
                                <span className="block font-bold">{coupon.label}</span>
                                <span className="text-[9px] text-stone-400 font-mono block mt-0.5">Code: {coupon.code}</span>
                              </div>
                            </div>
                            <span className="text-xs font-mono font-extrabold">
                              {coupon.type === 'percent' ? `${coupon.value}%` : `₹${coupon.value}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Service Fee Toggle */}
                  <div className="pt-4 border-t border-stone-200">
                    <span className="text-[10px] text-stone-400 uppercase tracking-widest font-extrabold block mb-3">
                      Hospitality Service Charge
                    </span>
                    <button
                      onClick={handleToggleServiceCharge}
                      className="w-full p-3 rounded-xl bg-stone-50 border border-stone-200 hover:border-stone-300 flex items-center justify-between transition duration-200 shadow-sm cursor-pointer"
                    >
                      <div className="text-left text-xs font-medium">
                        <span className="font-extrabold text-stone-900 block">10% Hospitality Fee</span>
                        <span className="text-[9.5px] text-stone-400 block mt-0.5">Optional charge for staff service quality</span>
                      </div>
                      <div>
                        {activeTable.serviceChargeEnabled ? (
                          <ToggleRight className="h-7 w-7 text-rose-500" />
                        ) : (
                          <ToggleLeft className="h-7 w-7 text-stone-350" />
                        )}
                      </div>
                    </button>
                  </div>

                </div>

              </div>

              {/* Calculations Settle Box Panel (Footer) */}
              <div className="mt-auto p-4 bg-stone-50 border border-stone-250 rounded-2xl grid grid-cols-1 md:grid-cols-2 gap-5 items-center shadow-sm">
                
                {/* Mathematical items logs */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-r-0 md:border-r border-stone-200 pr-0 md:pr-5">
                  <span className="text-xs text-stone-500 font-medium">Subtotal</span>
                  <span className="text-xs font-mono font-bold text-stone-850 text-right">₹{calculations.subtotal}</span>
                  
                  {/* Show discount row only if a coupon is active */}
                  {calculations.discount > 0 && (
                    <>
                      <span className="text-xs text-emerald-650 font-bold">Discount ({activeTable.discountCode})</span>
                      <span className="text-xs font-mono font-extrabold text-emerald-650 text-right">-₹{calculations.discount.toFixed(2)}</span>
                    </>
                  )}

                  <span className="text-xs text-stone-500 font-medium">Tax GST (5%)</span>
                  <span className="text-xs font-mono font-bold text-stone-850 text-right">₹{calculations.tax.toFixed(2)}</span>

                  <span className="text-xs text-stone-500 font-medium">Svc Charge (10%)</span>
                  <span className="text-xs font-mono font-bold text-stone-850 text-right">
                    {activeTable.serviceChargeEnabled ? `₹${calculations.serviceCharge.toFixed(2)}` : '₹0.00'}
                  </span>
                </div>

                {/* Settle invoice action trigger */}
                <div className="flex flex-col gap-4 text-center md:text-left pl-0 md:pl-3">
                  <div className="flex items-baseline justify-between md:justify-start gap-4">
                    <span className="text-xs text-stone-550 uppercase tracking-wider font-extrabold">Grand Total</span>
                    <span className="text-2xl font-extrabold text-stone-900 font-mono">
                      ₹{calculations.grandTotal.toFixed(2)}
                    </span>
                  </div>

                  <button
                    onClick={() => setShowThermalInvoice(true)}
                    className="w-full py-3 rounded-xl flex items-center justify-center gap-2 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-450 border border-rose-500/20 text-xs font-extrabold text-white transition shadow-md hover:shadow-lg transform active:scale-95 cursor-pointer"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Settle & Print Receipt</span>
                  </button>
                </div>

              </div>

            </div>
          )}
        </div>

      </div>

      {/* FIXED PRINTABLE THERMAL RECEIPT MODAL OVERLAY */}
      {showThermalInvoice && activeTable && (
        <ThermalInvoice
          table={activeTable}
          calculations={calculations}
          onClose={() => setShowThermalInvoice(false)}
          onFinalize={handleCompleteSettlement}
        />
      )}
    </div>
  );
}
