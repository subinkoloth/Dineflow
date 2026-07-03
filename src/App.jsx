import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RestaurantProvider } from './context/RestaurantContext';
import DineFlowPage from './pages/DineFlowPage';

/**
 * Main Application Router and Context Wrapper
 */
function App() {
  return (
    <RestaurantProvider>
      <BrowserRouter>
        <Routes>
          {/* Main DineFlow POS & Operations Dashboard Route */}
          <Route path="/dineflow" element={<DineFlowPage />} />
          
          {/* Fallback redirects to ensure seamless landing */}
          <Route path="/" element={<Navigate to="/dineflow" replace />} />
          <Route path="*" element={<Navigate to="/dineflow" replace />} />
        </Routes>
      </BrowserRouter>
    </RestaurantProvider>
  );
}

export default App;
