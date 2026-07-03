import React from 'react';
import { Minus, Plus, Trash2, MessageSquare, ChefHat, ArrowLeft } from 'lucide-react';

/**
 * ============================================================================
 * COMPONENT: OrderSummary
 * ============================================================================
 * 
 * WHAT IS THIS COMPONENT?
 * The "Order Summary Cart" displays the selected food items, quantities, 
 * and prices for the currently active table during order-taking. Waiters use this 
 * panel to verify the table's items, adjust quantities, type special cooking 
 * requests (Chef Notes), and send the ticket off to the kitchen!
 * 
 * INLINE NOTES IMPLEMENTATION:
 * Under each item in the cart, there is an input field bound to the item's
 * `modifier` property. Every character typed triggers the `onSetModifier` 
 * action callback, which instantly writes the note to the global state. 
 * This ensures chefs read special requests right next to the dish on the KDS.
 */
export default function OrderSummary({
  table,
  onUpdateQuantity,
  onRemoveItem,
  onSetModifier,
  onSendToKitchen,
  onCancel
}) {

  // Calculate the cart subtotal in real-time by summing (price * quantity) of all items
  const cartSubtotal = table.orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-stone-200 glass-panel shadow-sm overflow-hidden animate-fade-in">
      
      {/* ------------------ CART HEADER ------------------ */}
      <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/60">
        <div className="flex items-center gap-3">
          {/* Back to table map button */}
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg bg-stone-105 border border-stone-200 text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider">{table.name}</h3>
            <span className="text-[9.5px] text-stone-500 font-semibold uppercase tracking-wider">Cart Detail</span>
          </div>
        </div>
        <span className="px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider bg-sky-50 text-sky-700 rounded-md border border-sky-200">
          Ordering
        </span>
      </div>

      {/* ------------------ CART ACTIVE ITEMS LIST ------------------ */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
        {table.orderItems.length === 0 ? (
          // Empty State view when cart has no items
          <div className="h-full flex flex-col items-center justify-center text-center p-6 opacity-60">
            <ChefHat className="h-10 w-10 text-stone-300 mb-3" />
            <h5 className="text-stone-500 text-xs font-bold uppercase tracking-wider">Empty Cart</h5>
            <p className="text-stone-400 text-[10px] mt-1 max-w-[180px] leading-relaxed">
              Tap items on the menu to begin building this table's Malabar order.
            </p>
          </div>
        ) : (
          // Active items loop
          table.orderItems.map((item) => {
            return (
              <div
                key={item.id}
                className="flex flex-col p-3 rounded-xl bg-stone-50/50 border border-stone-200 hover:border-stone-350 transition shadow-sm"
              >
                {/* Main Row: Details, Quantities, Prices, Delete */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-xs font-bold text-stone-900">{item.name}</span>
                    <div className="text-[10px] text-stone-500 font-mono mt-0.5">₹{item.price} each</div>
                  </div>
                  
                  {/* Quantity adjustments: Minus, Count, Plus */}
                  <div className="flex items-center gap-2.5 bg-white border border-stone-200 rounded-lg p-1">
                    <button
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      className="p-1 rounded text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-xs font-extrabold text-stone-850 w-4 text-center font-mono">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      className="p-1 rounded text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Total price for this line item & delete button */}
                  <div className="text-right flex items-center gap-2.5">
                    <span className="text-xs font-extrabold text-sky-750 font-mono w-12">
                      ₹{item.price * item.quantity}
                    </span>
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="p-1 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Elegant, high-contrast, always-visible inline Chef Note input box */}
                <div className="mt-2.5 pt-2 border-t border-stone-150 flex items-center gap-2">
                  <span className="text-[9.5px] text-stone-400 font-extrabold uppercase tracking-wider shrink-0 flex items-center gap-1">
                    <MessageSquare className="h-3 w-3 text-stone-400" />
                    <span>Chef Note:</span>
                  </span>
                  <input
                    type="text"
                    value={item.modifier || ''}
                    // Typing instantly dispatches the note to global context state
                    onChange={(e) => onSetModifier(item.id, e.target.value)}
                    placeholder="spices, request (e.g. Spicy, extra masala)..."
                    className="flex-1 text-[10px] bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1 text-stone-800 font-medium focus:outline-none focus:border-emerald-600 focus:bg-white transition-all"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ------------------ FOOTER: CALCULATION SUMMARY & DISPATCH ACTIONS ------------------ */}
      <div className="p-4 bg-stone-50 border-t border-stone-200 space-y-4 shadow-[0_-2px_10px_rgba(120,113,108,0.02)]">
        <div className="flex items-center justify-between">
          <span className="text-xs text-stone-500 uppercase tracking-widest font-extrabold">Subtotal</span>
          <span className="text-base font-extrabold text-stone-900 font-mono">₹{cartSubtotal}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Back button */}
          <button
            onClick={onCancel}
            className="w-full py-2.5 rounded-xl border border-stone-250 bg-white text-xs font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition shadow-sm cursor-pointer"
          >
            Back to Tables
          </button>
          
          {/* Send to Kitchen trigger (disabled if cart is empty) */}
          <button
            onClick={onSendToKitchen}
            disabled={table.orderItems.length === 0}
            className={`w-full py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold text-white transition shadow-md cursor-pointer ${
              table.orderItems.length === 0
                ? 'bg-stone-200 text-stone-400 cursor-not-allowed border border-stone-200/50 shadow-none'
                : 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 border border-emerald-500/25 shadow-emerald-500/5'
            }`}
          >
            <ChefHat className="h-4 w-4" />
            <span>Send to Kitchen</span>
          </button>
        </div>
      </div>
    </div>
  );
}
