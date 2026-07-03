import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { MENU_ITEMS } from '../context/RestaurantContext';

/**
 * ============================================================================
 * COMPONENT: MenuCard (Memoised)
 * ============================================================================
 * 
 * WHAT IS THIS COMPONENT?
 * The "Menu Card Board" displays our full 60-item menu database grouped into 
 * simple clickable category tabs: Appetizers, Mains, Desserts, and Beverages.
 * Waiters click on these tabs, search descriptions, and tap the "+ Add" button
 * to slide dishes into the guest's cart.
 * 
 * PERFORMANCE OVERVIEW (React.memo):
 * The menu has 60 items. Every time a waiter changes a quantity or types in 
 * a Chef Note in the cart, the state changes. If we didn't optimize, React would 
 * re-render all 60 menu cards on every keypress!
 * 
 * To prevent this, we wrap MenuCard in `React.memo()`. 
 * React will now look at the component's input props (`onAddItem`). Since 
 * `onAddItem` is cached by `useCallback` in `WaiterPOS.jsx`, React realizes 
 * the inputs haven't changed and completely skips re-rendering this entire 
 * menu list, making the interface completely lag-free!
 */
const MenuCard = React.memo(({ onAddItem }) => {
  // Track which tab category is active (defaults to 'Starters')
  const [activeCategory, setActiveCategory] = useState('Starters');
  
  // Available tabs in our menu navigation
  const categories = ['Starters', 'Mains', 'Desserts', 'Beverages'];
  
  // Filter the full 60 items so we only show the ones matching the active tab
  const filteredItems = MENU_ITEMS.filter(item => item.category === activeCategory);

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-stone-200 p-5 glass-panel shadow-sm">
      
      {/* ------------------ CATEGORY TABS NAVIGATION ------------------ */}
      <div className="flex items-center gap-1.5 p-1 bg-stone-100 border border-stone-200/60 rounded-xl mb-6 self-start">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`px-4 py-2 rounded-lg text-xs font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
              activeCategory === category
                ? 'bg-white text-stone-900 shadow-sm border border-stone-200' // High-contrast active tab
                : 'text-stone-500 hover:text-stone-850 hover:bg-white/40' // Soft inactive tabs
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* ------------------ MENU CARD TILES GRID ------------------ */}
      <div className="flex-1 overflow-y-auto pr-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col justify-between p-4 rounded-xl bg-stone-50/50 border border-stone-200 hover:border-sky-300 hover:bg-stone-50/90 transition-all duration-300 transform hover:scale-[1.01] hover:shadow-sm"
            >
              <div>
                {/* Title and Price */}
                <div className="flex justify-between items-start mb-2 gap-3">
                  <h4 className="text-sm font-bold text-stone-900 group-hover:text-sky-700 transition-colors">
                    {item.name}
                  </h4>
                  <span className="text-sm font-extrabold text-sky-750 font-mono">
                    ₹{item.price}
                  </span>
                </div>
                {/* Description of the dish */}
                <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Card Footer: Category Label & Action Button */}
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[9.5px] text-stone-400 font-bold tracking-wide uppercase group-hover:text-stone-500 transition-colors">
                  {item.category.slice(0, -1)} {/* Strips the trailing 's' (e.g. Appetizers -> Appetizer) */}
                </span>
                
                {/* Add to order trigger */}
                <button
                  onClick={() => onAddItem(item)}
                  className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-500 text-sky-700 hover:text-white border border-sky-100 hover:border-sky-500 transition-all duration-200 shadow-sm cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="text-xs font-bold">Add</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

// Set component display name (useful for React DevTools debugging)
MenuCard.displayName = 'MenuCard';

export default MenuCard;
