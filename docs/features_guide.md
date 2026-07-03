# DineFlow POS & Operations — Features Guide

Welcome to the simple guide for **DineFlow**. This document explains all the key features built into this application and how they work in simple terms to help you operate the system.

---

## 🍽️ 1. Waiter POS Terminal (Taking Orders)

The **Waiter POS Terminal** is where waiters view tables, take orders, and send them to the kitchen.

| Feature Name | What it does | How to use it |
| :--- | :--- | :--- |
| **Interactive Table Grid** | Displays all 12 tables and shows their current occupancy status (Green for Available, Blue for Ordering, etc.). | Tap on any available table (e.g., Table 1) to open it and start taking an order. |
| **Calicut Paragon Menu** | Displays the full 60-item menu divided into 4 simple tabs (Starters, Mains, Desserts, and Beverages). | Use the top tab bar to switch categories, and click the **"Add"** button on a dish to add it to the table's cart. |
| **Always-Visible Chef Notes** | Allows waiters to write special requests (like "Spicy", "No onion", "Extra gravy") directly on each item in the cart. | Type the special instructions into the **"Chef Note:"** input box located directly under the item inside the cart. |
| **Send to Kitchen** | Dispatches the current cart items and chef notes straight to the KDS (Kitchen Display System). | Once the order is ready, tap the green **"Send to Kitchen"** button. The table's status will change to **Cooking**. |

---

## 👨‍🍳 2. Kitchen Display System (KDS Board)

The **Kitchen KDS Board** is a live monitor for the kitchen chefs to see what items they need to cook in real-time.

| Feature Name | What it does | How to use it |
| :--- | :--- | :--- |
| **Chef Prep Summary (Left)** | Aggregates all active orders in the kitchen and shows the total count of each dish that needs to be cooked. | Chefs look at this panel to see total bulk quantities (e.g. *Malabar Chicken Biryani: 4*). Special chef notes are aggregated together. |
| **Live Ticket Stopwatches** | Displays individual active order cards (tickets) with real-time timers showing how long guests have been waiting. | The timer automatically starts when a ticket is sent to the kitchen. It glows amber at 5 minutes and pulses red at 10 minutes. |
| **High-Contrast Notes** | Highlights special cooking instructions (like spice level requests) with a bright, glowing amber alert badge. | Chefs read the bold, underlined text next to the alert icon on the ticket to see custom cooking requests. |
| **Serve Order Action** | Informs the waiter that the food is ready and clears the ticket from the kitchen board. | Tap the green **"Serve Order"** button at the bottom of the ticket once the dishes are cooked. The table status changes to **Served**. |

---

## 💳 3. Cashier Billing Terminal (Checkout)

The **Cashier Terminal** is where the manager settles bills, prints receipts, and handles payments.

| Feature Name | What it does | How to use it |
| :--- | :--- | :--- |
| **Active Invoices Directory** | Lists all tables that currently have active orders in the restaurant. | Click on any active table from the list on the left to load its invoice details and adjustments. |
| **Invoice Edit Mode** | Allows cashiers to fix incorrect quantities, add new dishes, or delete wrong items before finalizing the bill. | Tap **"Edit Invoice"**. You can increase/decrease items, delete them with the trash icon, or select a new dish from the dropdown. |
| **Smart Modifiers Hide** | Automatically hides the special instruction boxes during edit mode. | The cashier doesn't need to do anything; the system automatically cleans up the screen to keep it clutter-free while editing. |
| **Discount Coupon Selector** | Applies standard Calicut Paragon discount codes (like `CHEF10` for 10% off) directly to the subtotal. | Tap on any of the coupon buttons (like VIP20 or WELCOME50) to apply/remove the discount instantly. |
| **Hospitality Charge Toggle** | Let's you add or remove a optional 10% Service Charge to the bill. | Tap the **"10% Hospitality Fee"** toggle button to switch it on or off as requested by the customer. |
| **Settle & Thermal Receipt** | Opens a printable, traditional paper-style thermal receipt layout. | Tap **"Settle & Print Receipt"**. You can click **"Print Receipt"** to trigger a physical printout, and click **"Settle Table"** to complete payment. |

---

## 🔄 4. System Settings & Sync

| Feature Name | What it does | How it works |
| :--- | :--- | :--- |
| **Local Storage Persistence** | Ensures all orders, active tickets, and tables are never lost if the browser page is refreshed. | The system automatically saves all operations continuously. You can refresh the page safely without losing any ongoing orders. |
| **Reset Operations** | Completely clears all active tables, wipes active kitchen tickets, and resets everything back to fresh status. | Tap the **"Reset Operations"** button located at the very bottom of the deep forest-green left navigation sidebar. |

---

## 🎨 5. Beautiful Aesthetics

DineFlow uses a highly responsive, modern, and beautiful design layout:
- **Ivory Daylight Canvas**: The background is a soft parchment sand cream color, creating a warm, premium full-service family dining feel.
- **Glowing Gradient Headers**: The main terminal pages are anchored with beautiful, glowing, deep-colored header banners (Emerald green, Honey Amber, and Crimson Rose) that feel alive and expensive.
- **Hover Micro-Animations**: Buttons, menu items, and tables have smooth transition effects that react instantly to cursor hovers and clicks.
