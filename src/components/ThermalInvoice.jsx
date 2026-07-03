import React from 'react';
import { Printer, Check, Landmark, X } from 'lucide-react';

/**
 * ============================================================================
 * COMPONENT: ThermalInvoice
 * ============================================================================
 * 
 * WHAT IS THIS COMPONENT?
 * This is the simulated paper checkout receipt (Thermal Invoice). It replicates
 * the design, typography, spacing, and layout of a traditional physical paper 
 * receipt printed at restaurant cashier booths (complete with dotted splitters, 
 * meta dates, itemized totals, VAT headers, and even a simulated bar code).
 * 
 * THE MAGIC OF PRINTING (window.print & CSS media queries):
 * Cashiers need to print this receipt for customers! 
 * - When the cashier clicks "Print Receipt", we call the browser's native 
 *   **`window.print()`** function.
 * - This opens the computer's standard system print dialog.
 * - To ensure that ONLY this receipt prints on the paper (and not the rest of 
 *   the app, sidebars, headers, and backgrounds), we have special **`@media print`** 
 *   rules inside [index.css].
 * - These CSS rules tell the browser: "When printing, hide every single div on 
 *   the screen EXCEPT the `.print-invoice-area` receipt card."
 */
export default function ThermalInvoice({
  table,
  calculations,
  onClose,
  onFinalize
}) {
  const { name, orderItems, discountCode, serviceChargeEnabled } = table;
  const { subtotal, tax, serviceCharge, discount, grandTotal, coupon } = calculations;

  const handlePrint = () => {
    window.print();
  };

  // Format current date as DD-MM-YYYY
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const year = today.getFullYear();
  const formattedDate = `${day}-${month}-${year}`;

  // Format current time as HH:MM AM/PM
  const formattedTime = today.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  // Dynamic bill number sequence
  const billNo = `102${table.id}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/45 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white border border-stone-250 rounded-2xl p-6 shadow-2xl flex flex-col max-h-[90vh] animate-slide-in">
        
        {/* ------------------ MODAL HEADER ACTIONS ------------------ */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 mb-4 bg-stone-50/10">
          <div className="flex items-center gap-2">
            <Landmark className="h-4.5 w-4.5 text-emerald-600" />
            <h3 className="text-sm font-extrabold text-stone-900 uppercase tracking-wider">Settlement Receipt</h3>
          </div>
          {/* Close button */}
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-stone-105 text-stone-500 hover:text-stone-900 border border-stone-200/60 hover:bg-stone-200 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ------------------ THE PRINTABLE RECEIPT CONTAINER ------------------ */}
        <div className="flex-1 overflow-y-auto pr-1 mb-5">
          {/* The print-invoice-area class matches the print styling overrides in index.css */}
          <div className="print-invoice-area bg-white text-zinc-950 p-6 rounded-lg font-thermal border border-stone-300 shadow-md">
            
            {/* Logo & Header info */}
            <div className="text-center space-y-1">
              <p className="text-xs font-bold text-zinc-950 tracking-widest select-none">========================================================</p>
              <h1 className="text-base font-extrabold uppercase tracking-widest text-zinc-950">MALABAR  HOTEL</h1>
              <p className="text-[10px] font-bold text-zinc-700">MG Road, Kochi, Kerala - 682001</p>
              <p className="text-[9.5px] font-bold text-zinc-700">GSTIN : 32ABCDE1234F1Z5</p>
              <p className="text-xs font-bold text-zinc-950 tracking-widest select-none">========================================================</p>
            </div>

            {/* Bill Title */}
            <div className="text-center my-3">
              <h2 className="text-xs font-extrabold tracking-widest text-zinc-950 uppercase">TAX INVOICE / BILL</h2>
            </div>

            {/* Bill Meta Details */}
            <div className="text-[10.5px] space-y-1 text-zinc-900 font-bold leading-normal">
              <div className="flex justify-between">
                <span>Bill No      : {billNo}</span>
              </div>
              <div className="flex justify-between">
                <span>Date         : {formattedDate}</span>
              </div>
              <div className="flex justify-between">
                <span>Time         : {formattedTime}</span>
              </div>
              <div className="flex justify-between">
                <span>Table No     : {table.id.toString().padStart(2, '0')}</span>
              </div>
              <div className="flex justify-between">
                <span>Cashier      : Admin</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Mode : UPI</span>
              </div>
            </div>

            {/* Column Divider */}
            <div className="text-xs font-bold text-zinc-950 tracking-widest select-none my-2">
              --------------------------------------------------------
            </div>

            {/* Columns header */}
            <div className="text-[10.5px] font-bold text-zinc-950 flex justify-between uppercase">
              <span className="w-[45%] text-left">Item</span>
              <span className="w-[15%] text-center">Qty</span>
              <span className="w-[20%] text-right">Rate</span>
              <span className="w-[20%] text-right">Amount</span>
            </div>

            {/* Column Divider */}
            <div className="text-xs font-bold text-zinc-950 tracking-widest select-none my-2">
              --------------------------------------------------------
            </div>

            {/* Loop through each item in the order */}
            <div className="text-[10.5px] space-y-2.5 text-zinc-900 font-bold">
              {orderItems.map((item) => (
                <div key={item.id} className="flex flex-col">
                  <div className="flex justify-between items-start leading-tight">
                    <span className="w-[45%] text-left">{item.name}</span>
                    <span className="w-[15%] text-center">{item.quantity}</span>
                    <span className="w-[20%] text-right">{item.price}</span>
                    <span className="w-[20%] text-right">₹{item.price * item.quantity}</span>
                  </div>
                  {/* Append custom notes to print invoice if present */}
                  {item.modifier && (
                    <span className="text-[9px] text-zinc-500 italic ml-2">
                      * Instruction: "{item.modifier}"
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Column Divider */}
            <div className="text-xs font-bold text-zinc-950 tracking-widest select-none my-2">
              --------------------------------------------------------
            </div>

            {/* Computations list breakdown */}
            <div className="text-[10.5px] space-y-1.5 text-zinc-900 font-bold">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">₹{subtotal.toFixed(2)}</span>
              </div>
              
              {/* Only show coupon discount if active */}
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Discount ({discountCode} / {coupon?.label || ''})</span>
                  <span className="font-mono">-₹{discount.toFixed(2)}</span>
                </div>
              )}

              {/* Split GST into CGST (2.5%) and SGST (2.5%) */}
              <div className="flex justify-between">
                <span>CGST (2.5%)</span>
                <span className="font-mono">₹{(tax / 2).toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>SGST (2.5%)</span>
                <span className="font-mono">₹{(tax / 2).toFixed(2)}</span>
              </div>

              {/* Only show service charge row if flipped by cashier */}
              <div className="flex justify-between">
                <span>Service Charge</span>
                <span className="font-mono">₹{serviceCharge.toFixed(2)}</span>
              </div>

              {/* Column Divider */}
              <div className="text-xs font-bold text-zinc-950 tracking-widest select-none my-2">
                --------------------------------------------------------
              </div>

              {/* Bold Grand total for invoice checkout */}
              <div className="flex justify-between text-xs font-bold text-zinc-950 uppercase">
                <span>GRAND TOTAL</span>
                <span className="font-mono text-sm">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Column Divider */}
            <div className="text-xs font-bold text-zinc-950 tracking-widest select-none my-2">
              --------------------------------------------------------
            </div>

            {/* Bottom Footer Details */}
            <div className="text-center space-y-2 mt-4">
              <p className="text-[10px] font-extrabold text-zinc-900 uppercase tracking-wide">THANK YOU - VISIT AGAIN 😊</p>
              <p className="text-[9px] font-bold text-zinc-650 tracking-wide">Authentic Kerala Cuisine</p>
              <p className="text-xs font-bold text-zinc-950 tracking-widest select-none">========================================================</p>
            </div>

          </div>
        </div>

        {/* ------------------ MODAL ACTION FOOTER BUTTONS ------------------ */}
        <div className="grid grid-cols-2 gap-3 mt-auto border-t border-stone-100 pt-4">
          {/* Print action trigger */}
          <button
            onClick={handlePrint}
            className="py-2.5 rounded-xl border border-stone-250 bg-stone-50 hover:bg-stone-100 text-xs font-bold text-stone-700 hover:text-stone-900 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Printer className="h-4 w-4" />
            <span>Print Receipt</span>
          </button>
          
          {/* Complete settlement, reset table available */}
          <button
            onClick={onFinalize}
            className="py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 border border-emerald-500/25 text-xs font-bold text-white transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>Settle Table</span>
          </button>
        </div>

      </div>
    </div>
  );
}
