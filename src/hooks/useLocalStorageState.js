import { useReducer, useEffect } from 'react';

/**
 * ============================================================================
 * CUSTOM REACT HOOK: useLocalStorageState
 * ============================================================================
 * 
 * WHAT IS THIS HOOK FOR?
 * This is like React's standard `useReducer` hook, but with a superpower! 
 * Every time the restaurant state changes (e.g., adding an item, serving a table, 
 * applying a discount), this hook automatically saves the updated state to the 
 * browser's hard drive (localStorage). 
 * 
 * WHY IS THIS USEFUL?
 * If the internet drops out, or if the waiter accidentally refreshes the browser,
 * or if the cashier closes the tab, NO ORDER DATA IS LOST. When the page reloads, 
 * the app instantly remembers all tables, active kitchen tickets, and subtotals.
 * 
 * HOW IT WORKS UNDER THE HOOD:
 * 1. INITIALIZATION: When the app first loads, this hook checks if there's any 
 *    saved restaurant data in localStorage under the key 'dineflow_state'.
 *    - If data is found, it loads that saved data.
 *    - If no data is found (e.g., first time opening the app), it falls back 
 *      to the fresh, clean initial state.
 * 2. SYNC EFFECT: We use a `useEffect` hook that listens for any changes to 
 *    the `state` object. Whenever the state changes, it serializes the entire 
 *    state to a JSON string and writes it back to localStorage.
 */
export function useLocalStorageState(reducer, initialState, key = 'dineflow_state') {
  
  // 1. Initialize the state machine
  const [state, dispatch] = useReducer(reducer, initialState, (defaultInitialState) => {
    try {
      // Look up existing saved data in the browser's storage
      const stored = localStorage.getItem(key);
      
      if (stored) {
        const parsed = JSON.parse(stored);
        
        // Safety check: Make sure the parsed object is valid and has our tables/tickets
        // list so we don't accidentally load corrupt data
        if (parsed && typeof parsed === 'object' && parsed.tables && parsed.tickets) {
          return parsed;
        }
      }
    } catch (error) {
      // If reading from storage fails (unlikely, but possible if security settings block it),
      // print an error and fall back to a fresh screen.
      console.error(`[LocalStorage Init Error] Could not parse stored state for key "${key}":`, error);
    }
    
    // Default to the empty initial state if nothing was saved
    return defaultInitialState;
  });

  // 2. Automatically save state whenever it changes
  useEffect(() => {
    try {
      // Convert the Javascript state object into a flat text string and save it
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error(`[LocalStorage Sync Error] Could not save state for key "${key}":`, error);
    }
  }, [key, state]); // This effect re-runs ONLY when the key or the state changes

  // Return the current state and the trigger action function (dispatch)
  return [state, dispatch];
}
