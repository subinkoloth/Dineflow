import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

/**
 * ============================================================================
 * THE CULINARY DATABASE: Calicut Paragon Mega-Menu
 * ============================================================================
 */
export const MENU_ITEMS = [
  // ------------------ STARTERS (Appetizers — exactly 8 items) ------------------
  { id: '1', name: 'Chicken Lollipop', price: 320, category: 'Starters', description: 'Crispy fried chicken tossed in spicy chilli sauce' },
  { id: '2', name: 'Pandan Chicken', price: 360, category: 'Starters', description: 'Fried chicken wrapped in pandan leaves with sweet chilli dip' },
  { id: '3', name: 'Nadan Grilled Chicken', price: 380, category: 'Starters', description: 'Kerala-style grilled chicken with coconut cream sauce' },
  { id: '4', name: 'Dynamite Cauliflower', price: 240, category: 'Starters', description: 'Crispy cauliflower in creamy spicy dynamite sauce' },
  { id: '5', name: 'Butter Garlic Prawns', price: 520, category: 'Starters', description: 'Juicy prawns sautéed in butter garlic masala' },
  { id: '6', name: 'Fish Tawa Fry', price: 420, category: 'Starters', description: 'Fresh fish marinated with Malabar spices and pan fried' },
  { id: '7', name: 'Beef Chilli', price: 360, category: 'Starters', description: 'Tender beef cooked with coconut slices and chilli' },
  { id: '8', name: 'Squid Pepper Fry', price: 440, category: 'Starters', description: 'Fried squid tossed with pepper and curry leaves' },

  // ------------------ MAIN COURSE (Mains — exactly 10 items) ------------------
  { id: '9', name: 'Malabar Chicken Biriyani', price: 260, category: 'Mains', description: 'Aromatic jeerakasala rice with spicy chicken masala' },
  { id: '10', name: 'Mutton Biriyani', price: 340, category: 'Mains', description: 'Traditional Malabar dum biriyani with tender mutton' },
  { id: '11', name: 'Fish Mango Curry', price: 380, category: 'Mains', description: 'Kerala-style fish curry with raw mango & coconut' },
  { id: '12', name: 'Chicken Stew', price: 180, category: 'Mains', description: 'Creamy, comforting chicken stew simmered in fresh coconut milk, ginger, and mild green chilis' },
  { id: '13', name: 'Beef Curry', price: 180, category: 'Mains', description: 'Tender beef chunks slow-cooked in a spicy, rich gravy of roasted coconut and native Malabar spices' },
  { id: '14', name: 'Chicken Curry', price: 160, category: 'Mains', description: 'Traditional home-style Malabar chicken curry in a thick onion-tomato gravy infused with curry leaves' },
  { id: '15', name: 'Prawns Roast', price: 420, category: 'Mains', description: 'Kerala-style prawns cooked with shallots & spices' },
  { id: '16', name: 'Fish Meals', price: 220, category: 'Mains', description: 'Kerala meals served with fish curry and side dishes' },
  { id: '17', name: 'Kerala Porotta', price: 21, category: 'Mains', description: 'Multi-layered, flaky, and ultra-soft flatbread beaten out fresh on the tawa' },
  { id: '18', name: 'Lacy Appam', price: 18, category: 'Mains', description: 'Fermented rice-powder crepes with a soft, pillowy center' },

  // ------------------ DESSERTS (exactly 8 items) ------------------
  { id: '19', name: 'Tender Coconut Pudding', price: 160, category: 'Desserts', description: 'Creamy elaneer pudding with coconut flavour' },
  { id: '20', name: 'Elaneer Payasam', price: 180, category: 'Desserts', description: 'Kerala-style tender coconut dessert' },
  { id: '21', name: 'Gulab Jamun with Rabadi', price: 190, category: 'Desserts', description: 'Warm gulab jamun served with chilled rabadi' },
  { id: '22', name: 'Falooda', price: 210, category: 'Desserts', description: 'Ice cream dessert with vermicelli & jelly' },
  { id: '23', name: 'Fruit Salad with Ice Cream', price: 180, category: 'Desserts', description: 'Fresh fruits topped with vanilla ice cream' },
  { id: '24', name: 'Hot Ney Payasam', price: 170, category: 'Desserts', description: 'Traditional Kerala ghee payasam' },
  { id: '25', name: 'Sizzling Chocolate Brownie', price: 180, category: 'Desserts', description: 'Fudgy walnut brownie served on a piping hot iron plate' },
  { id: '26', name: 'Lotus Biscoff Mousse', price: 125, category: 'Desserts', description: 'Trendy, airy fresh-cream dessert layered with crushed Biscoff biscuits' },

  // ------------------ BEVERAGES (exactly 8 items) ------------------
  { id: '27', name: 'Suleimani Tea', price: 40, category: 'Beverages', description: 'Black tea with lemon & spices' },
  { id: '28', name: 'Dancing Tea', price: 60, category: 'Beverages', description: 'Layered creamy tea special' },
  { id: '29', name: 'Filter Coffee', price: 55, category: 'Beverages', description: 'South Indian strong filter coffee' },
  { id: '30', name: 'Cold Coffee', price: 140, category: 'Beverages', description: 'Chilled coffee with ice cream' },
  { id: '31', name: 'Fresh Lime Juice', price: 60, category: 'Beverages', description: 'Sweet/salted lime cooler' },
  { id: '32', name: 'Watermelon Juice', price: 90, category: 'Beverages', description: 'Fresh chilled watermelon juice' },
  { id: '33', name: 'Avocado Shake', price: 180, category: 'Beverages', description: 'Thick creamy avocado milkshake' },
  { id: '34', name: 'Mojito', price: 130, category: 'Beverages', description: 'Mint & lime refreshing cooler' }
];

/**
 * ============================================================================
 * COUPONS DATABASE
 * ============================================================================
 */
export const COUPONS = [
  { code: 'CHEF10', label: 'Chef Special (10% Off)', type: 'percent', value: 10 },
  { code: 'VIP20', label: 'VIP Executive (20% Off)', type: 'percent', value: 20 },
  { code: 'WELCOME50', label: 'Welcome Hospitality (₹50 Off)', type: 'fixed', value: 50 }
];

const INITIAL_TABLES = [
  { id: 1, name: 'Table 1', seats: 2, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 2, name: 'Table 2', seats: 2, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 3, name: 'Table 3', seats: 4, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 4, name: 'Table 4', seats: 4, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 5, name: 'Table 5', seats: 6, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 6, name: 'Table 6', seats: 6, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 7, name: 'Table 7', seats: 8, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 8, name: 'Table 8', seats: 8, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 9, name: 'Table 9', seats: 4, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 10, name: 'Table 10', seats: 4, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 11, name: 'Table 11', seats: 2, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true },
  { id: 12, name: 'Table 12', seats: 10, status: 'available', orderItems: [], discountCode: '', serviceChargeEnabled: true }
];

const INITIAL_STATE = {
  tables: INITIAL_TABLES,
  tickets: []
};

const RestaurantStateContext = createContext();
const RestaurantDispatchContext = createContext();

/**
 * ============================================================================
 * CONTEXT PROVIDER: RestaurantProvider
 * ============================================================================
 */
export function RestaurantProvider({ children }) {
  const [state, setState] = useState(INITIAL_STATE);
  const socketRef = useRef(null);

  // Initialize data load and WebSocket client listeners
  useEffect(() => {
    // 1. Fetch live DB state immediately on mount to prevent visual flickers
    const loadInitialState = async () => {
      try {
        const response = await fetch('http://localhost:5001/api/tables');
        if (response.ok) {
          const data = await response.json();
          setState(data);
        }
      } catch (error) {
        console.error('Error loading initial DineFlow state:', error);
      }
    };

    loadInitialState();

    // 2. Establish connection to Socket.io backend
    const socket = io('http://localhost:5001');
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Real-time terminal connected to DineFlow Backend Engine.');
    });

    // 3. Receive real-time full database broadcasts and update context state
    socket.on('state_update', (newState) => {
      setState(newState);
    });

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, []);

  /**
   * ============================================================================
   * ASYNCHRONOUS BRIDGE DISPATCH SYSTEM
   * ============================================================================
   * Translates the original useReducer action payloads into Express REST calls.
   * On server side, every successful REST update triggers a database write
   * and auto-broadcasts the fresh state back, which triggers our local setState
   * callback and renders all terminals in exact synchronization.
   */
  const dispatch = async (action) => {
    try {
      switch (action.type) {
        
        // 1. OPEN_TABLE: Seating guests and switching status to 'ordering'
        case 'OPEN_TABLE':
          await fetch('http://localhost:5001/api/tables/open', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tableId: action.payload.tableId })
          });
          break;

        // 2. ADD_TO_ORDER: Adding dish to table's active cart
        case 'ADD_TO_ORDER':
          await fetch('http://localhost:5001/api/orders/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tableId: action.payload.tableId,
              item: action.payload.item
            })
          });
          break;

        // 3. REMOVE_FROM_ORDER: Wipe dish completely from table's cart
        case 'REMOVE_FROM_ORDER':
          await fetch('http://localhost:5001/api/orders/remove', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tableId: action.payload.tableId,
              itemId: action.payload.itemId
            })
          });
          break;

        // 4. UPDATE_QUANTITY: Adjust dish counts in cart (+1/-1)
        case 'UPDATE_QUANTITY':
          await fetch('http://localhost:5001/api/orders/quantity', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tableId: action.payload.tableId,
              itemId: action.payload.itemId,
              delta: action.payload.delta
            })
          });
          break;

        // 5. SET_MODIFIER: Waiter inputs custom inline chef instruction notes
        case 'SET_MODIFIER':
          await fetch('http://localhost:5001/api/orders/modifier', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tableId: action.payload.tableId,
              itemId: action.payload.itemId,
              modifier: action.payload.modifier
            })
          });
          break;

        // 6. SEND_TO_KITCHEN: Deep clone order and send live ticket card to active KDS board
        case 'SEND_TO_KITCHEN':
          await fetch('http://localhost:5001/api/kitchen/push', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tableId: action.payload.tableId })
          });
          break;

        // 7. SERVE_ITEM: Chef serves ticket, table updates to 'served' status
        case 'SERVE_ITEM':
          await fetch('http://localhost:5001/api/kitchen/serve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ticketId: action.payload.ticketId })
          });
          break;

        // 8. APPLY_DISCOUNT: Apply cashier checkout coupon discount code
        case 'APPLY_DISCOUNT':
          await fetch('http://localhost:5001/api/tables/discount', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tableId: action.payload.tableId,
              code: action.payload.code
            })
          });
          break;

        // 9. TOGGLE_SERVICE_CHARGE: Flip the 10% hospitality surcharge
        case 'TOGGLE_SERVICE_CHARGE':
          await fetch('http://localhost:5001/api/tables/service-charge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tableId: action.payload.tableId })
          });
          break;

        // 10. PROCESS_BILLING: Ready for cashier settlement (rose pink indicator)
        case 'PROCESS_BILLING':
          await fetch('http://localhost:5001/api/tables/billing', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tableId: action.payload.tableId })
          });
          break;

        // 11. CLEAR_TABLE: Customer pays, reset table back to green (Available)
        case 'CLEAR_TABLE':
          await fetch('http://localhost:5001/api/billing/settle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tableId: action.payload.tableId })
          });
          break;

        default:
          console.warn(`Unrecognized dispatch action triggered in Context bridge: ${action.type}`);
      }
    } catch (error) {
      console.error(`DineFlow Context bridge failed on action: ${action.type}`, error);
    }
  };

  return (
    <RestaurantStateContext.Provider value={state}>
      <RestaurantDispatchContext.Provider value={dispatch}>
        {children}
      </RestaurantDispatchContext.Provider>
    </RestaurantStateContext.Provider>
  );
}

export function useRestaurantState() {
  const context = useContext(RestaurantStateContext);
  if (context === undefined) {
    throw new Error('useRestaurantState must be used within a RestaurantProvider');
  }
  return context;
}

export function useRestaurantDispatch() {
  const context = useContext(RestaurantDispatchContext);
  if (context === undefined) {
    throw new Error('useRestaurantDispatch must be used within a RestaurantProvider');
  }
  return context;
}
