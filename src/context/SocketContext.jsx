import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!user) { socketRef.current?.disconnect(); return; }

    const token = localStorage.getItem('accessToken');
    const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socket.on('connect', () => {
      setConnected(true);
      console.log('🔌 Socket connected');
    });
    socket.on('disconnect', () => setConnected(false));

    // Global notification handler
    socket.on('notification:new', (data) => {
      toast(data.title || 'New notification', {
        icon: '🔔',
        style: { background: 'var(--clr-surface)', color: 'var(--clr-text)', border: '1px solid var(--clr-gold)' }
      });
    });

    socket.on('order:statusUpdate', (data) => {
      const messages = {
        confirmed: '✅ Order confirmed!',
        preparing: '👨‍🍳 Chef is preparing your order',
        ready: '🍽️ Your order is ready!',
        served: '🥘 Order served!',
        completed: '⭐ Order completed!',
        cancelled: '❌ Order cancelled',
      };
      if (messages[data.status]) toast(messages[data.status]);
    });

    socket.on('payment:success', (data) => {
      toast.success(`Payment of ₹${data.amount} received!`);
    });

    socketRef.current = socket;
    return () => { socket.disconnect(); socketRef.current = null; };
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
