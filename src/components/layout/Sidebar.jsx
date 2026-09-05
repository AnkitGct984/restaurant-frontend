import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import {
  MdDashboard, MdRestaurantMenu, MdTableRestaurant,
  MdEventSeat, MdShoppingCart, MdKitchen, MdPayment,
  MdInventory, MdPeople, MdNotifications, MdPerson,
  MdLogout, MdClose, MdMenu, MdStar, MdBarChart
} from 'react-icons/md';
import './Sidebar.css';

const navByRole = {
  customer: [
    { to: '/dashboard', icon: MdDashboard, label: 'Home' },
    { to: '/menu', icon: MdRestaurantMenu, label: 'Menu' },
    { to: '/reservations', icon: MdEventSeat, label: 'Reservations' },
    { to: '/orders', icon: MdShoppingCart, label: 'My Orders' },
    { to: '/profile', icon: MdPerson, label: 'Profile' },
  ],
  chef: [
    { to: '/kitchen', icon: MdKitchen, label: 'Kitchen Board' },
    { to: '/menu', icon: MdRestaurantMenu, label: 'Menu' },
    { to: '/inventory', icon: MdInventory, label: 'Inventory' },
  ],
  waiter: [
    { to: '/tables', icon: MdTableRestaurant, label: 'Tables' },
    { to: '/orders', icon: MdShoppingCart, label: 'Orders' },
    { to: '/reservations', icon: MdEventSeat, label: 'Reservations' },
    { to: '/kitchen', icon: MdKitchen, label: 'Kitchen Status' },
  ],
  admin: [
    { to: '/admin', icon: MdDashboard, label: 'Dashboard' },
    { to: '/admin/sales', icon: MdBarChart, label: 'Sales Reports' },
    { to: '/menu', icon: MdRestaurantMenu, label: 'Menu Manager' },
    { to: '/tables', icon: MdTableRestaurant, label: 'Tables' },
    { to: '/orders', icon: MdShoppingCart, label: 'Orders' },
    { to: '/reservations', icon: MdEventSeat, label: 'Reservations' },
    { to: '/kitchen', icon: MdKitchen, label: 'Kitchen' },
    { to: '/payments', icon: MdPayment, label: 'Payments' },
    { to: '/inventory', icon: MdInventory, label: 'Inventory' },
    { to: '/admin/users', icon: MdPeople, label: 'Staff & Users' },
  ],
};

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const nav = navByRole[user?.role] || navByRole.customer;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar${open ? ' sidebar-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">🍽️</div>
          <div className="logo-text">
            <span className="logo-name">Savoria</span>
            <span className="logo-tagline">Restaurant Suite</span>
          </div>
          <button className="sidebar-close" onClick={onClose}><MdClose /></button>
        </div>

        {/* User chip */}
        <div className="sidebar-user">
          <div className="user-avatar">
            {user?.avatar?.url
              ? <img src={user.avatar.url} alt={user.name} />
              : <span>{user?.name?.[0]?.toUpperCase()}</span>
            }
          </div>
          <div className="user-info">
            <p className="user-name">{user?.name}</p>
            <span className={`badge badge-gold role-badge`}>{user?.role}</span>
          </div>
        </div>

        <div className="sidebar-divider" />

        {/* Nav */}
        <nav className="sidebar-nav">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              onClick={onClose}
            >
              <Icon className="link-icon" />
              <span>{label}</span>
              {label === 'My Orders' && itemCount > 0 && (
                <span className="nav-badge">{itemCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-divider" />

        {/* Bottom actions */}
        <div className="sidebar-bottom">
          <NavLink to="/notifications" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`} onClick={onClose}>
            <MdNotifications className="link-icon" />
            <span>Notifications</span>
          </NavLink>
          <button className="sidebar-link sidebar-logout" onClick={handleLogout}>
            <MdLogout className="link-icon" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
