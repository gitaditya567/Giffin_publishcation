"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { cartKey, formatsOf, priceOf } from "../lib/books";

const AppContext = createContext();

const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initialize Auth & Cart from LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedToken = localStorage.getItem("griffin_token");
      const storedUser = localStorage.getItem("griffin_user");
      const storedCart = localStorage.getItem("griffin_cart_inr");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      }
      setLoading(false);
    }
  }, []);

  // Sync Cart to LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined" && !loading) {
      localStorage.setItem("griffin_cart_inr", JSON.stringify(cart));
    }
  }, [cart, loading]);

  // Auth Operations
  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Login failed");
      }
      
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("griffin_token", data.token);
      localStorage.setItem("griffin_user", JSON.stringify(data.user));
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  const signup = async (name, email, password, role) => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Registration failed");
      }
      
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("griffin_token", data.token);
      localStorage.setItem("griffin_user", JSON.stringify(data.user));
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("griffin_token");
    localStorage.removeItem("griffin_user");
  };

  // Cart Operations
  // Cart lines are kept per book and format (see cartKey).
  const addToCart = (book, format = formatsOf(book)[0]?.format) => {
    const price = priceOf(book, format);
    if (price == null) return;
    const key = cartKey({ book, format });
    setCart((prevCart) => {
      if (prevCart.some((item) => cartKey(item) === key)) {
        return prevCart.map((item) => (cartKey(item) === key ? { ...item, quantity: item.quantity + 1 } : item));
      }
      return [...prevCart, { book, format, quantity: 1, price }];
    });
  };

  const removeFromCart = (key) => {
    setCart((prevCart) => prevCart.filter((item) => cartKey(item) !== key));
  };

  const updateCartQuantity = (key, qty) => {
    if (qty <= 0) {
      removeFromCart(key);
      return;
    }
    setCart((prevCart) => prevCart.map((item) => (cartKey(item) === key ? { ...item, quantity: qty } : item)));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Submission operations (Multi-part/form-data)
  const submitProposal = async (formData) => {
    try {
      const res = await fetch(`${API_URL}/submissions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData, // FormData contains the file and fields
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Submission failed");
      }
      return { success: true, data: data.data };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  // Get current user's submissions
  const getMySubmissions = async () => {
    try {
      const res = await fetch(`${API_URL}/submissions/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      return data.success ? data.data : [];
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  // Submit Contact Form
  const submitContactForm = async (name, email, phone, subject, message) => {
    try {
      const res = await fetch(`${API_URL}/contacts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      return { success: data.success, error: data.error };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  // Place Order
  const checkoutCart = async (shippingAddress) => {
    try {
      const itemsPayload = cart.map((item) => ({
        book: item.book._id,
        format: item.format || item.book.type,
        quantity: item.quantity,
      }));

      const res = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: itemsPayload, shippingAddress }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || "Checkout failed");
      }
      clearCart();
      return { success: true, data: data.data };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  // Get the current user's orders
  const getOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      return data.success ? data.data : [];
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        cart,
        loading,
        apiUrl: API_URL,
        login,
        signup,
        logout,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        submitProposal,
        getMySubmissions,
        submitContactForm,
        checkoutCart,
        getOrders,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
