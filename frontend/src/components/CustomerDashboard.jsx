import { useState, useContext } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '@/App';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Home, History, LogOut, ScanLine } from 'lucide-react';
import ProductList from '@/components/customer/ProductList';
import QRScanner from '@/components/customer/QRScanner';
import Cart from '@/components/customer/Cart';
import OrderHistory from '@/components/customer/OrderHistory';

export default function CustomerDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/customer', icon: Home, label: 'Home', testId: 'home-nav' },
    { path: '/customer/scan', icon: ScanLine, label: 'Scan QR', testId: 'scan-nav' },
    { path: '/customer/cart', icon: ShoppingCart, label: 'Cart', testId: 'cart-nav' },
    { path: '/customer/orders', icon: History, label: 'Orders', testId: 'orders-nav' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-indigo-600" style={{ fontFamily: 'Playfair Display, serif' }}>
              Smart Retail
            </h1>
            <p className="text-sm text-gray-600">Welcome, {user?.name}</p>
          </div>
          <Button 
            variant="outline" 
            onClick={logout}
            data-testid="logout-btn"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto">
            {menuItems.map((item) => (
              <Button
                key={item.path}
                variant={location.pathname === item.path ? 'default' : 'ghost'}
                onClick={() => navigate(item.path)}
                className="flex items-center gap-2 whitespace-nowrap"
                data-testid={item.testId}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route index element={<ProductList />} />
          <Route path="scan" element={<QRScanner />} />
          <Route path="cart" element={<Cart />} />
          <Route path="orders" element={<OrderHistory />} />
        </Routes>
      </main>
    </div>
  );
}