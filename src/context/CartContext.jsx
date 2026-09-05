import React, { createContext, useContext, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [tableId, setTableId] = useState(null);

  const addItem = useCallback((menuItem, quantity = 1, customization = '') => {
    setItems(prev => {
      const exists = prev.find(i => i.menuItem._id === menuItem._id && i.customization === customization);
      if (exists) {
        toast.success(`${menuItem.name} quantity updated`);
        return prev.map(i =>
          i.menuItem._id === menuItem._id && i.customization === customization
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      toast.success(`${menuItem.name} added to cart`);
      return [...prev, { menuItem, quantity, customization, price: menuItem.discountPrice || menuItem.price }];
    });
  }, []);

  const removeItem = useCallback((menuItemId, customization = '') => {
    setItems(prev => prev.filter(i => !(i.menuItem._id === menuItemId && i.customization === customization)));
  }, []);

  const updateQty = useCallback((menuItemId, customization = '', delta) => {
    setItems(prev => prev.map(i => {
      if (i.menuItem._id === menuItemId && i.customization === customization) {
        const newQty = i.quantity + delta;
        return newQty <= 0 ? null : { ...i, quantity: newQty };
      }
      return i;
    }).filter(Boolean));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const subtotal  = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const gst       = parseFloat((subtotal * 0.18).toFixed(2));
  const service   = parseFloat((subtotal * 0.05).toFixed(2));
  const grandTotal= parseFloat((subtotal + gst + service).toFixed(2));
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, tableId, setTableId,
      addItem, removeItem, updateQty, clearCart,
      subtotal, gst, service, grandTotal, itemCount
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
