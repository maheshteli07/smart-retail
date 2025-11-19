import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import Landing from "@/components/Landing";
import Auth from "@/components/Auth";
import CustomerDashboard from "@/components/CustomerDashboard";
import ShopkeeperDashboard from "@/components/ShopkeeperDashboard";
import AdminDashboard from "@/components/AdminDashboard";
import { Toaster } from "@/components/ui/sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const AuthContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Verify token by fetching user cart or profile
      axios.get(`${API}/cart`)
        .then(() => {
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        })
        .catch(() => {
          logout();
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setToken(token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="text-xl font-medium text-gray-700">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={user ? <Navigate to={`/${user.role}`} /> : <Landing />} />
            <Route path="/auth/:role" element={<Auth />} />
            <Route 
              path="/customer/*" 
              element={user && user.role === "customer" ? <CustomerDashboard /> : <Navigate to="/" />} 
            />
            <Route 
              path="/shopkeeper/*" 
              element={user && user.role === "shopkeeper" ? <ShopkeeperDashboard /> : <Navigate to="/" />} 
            />
            <Route 
              path="/admin/*" 
              element={user && user.role === "admin" ? <AdminDashboard /> : <Navigate to="/" />} 
            />
          </Routes>
        </BrowserRouter>
        <Toaster richColors position="top-right" />
      </div>
    </AuthContext.Provider>
  );
}

import React from "react";
export default App;