import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdMenu, MdSearch, MdNotifications, MdShoppingCart, MdWifi, MdWifiOff } from 'react-icons/md';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useSocket } from '../../context/SocketContext';
import { notificationAPI } from '../../services/api';
import './Header.css';

export default function Header({ onMenuClick, title }) {
  const { user } = useAuth();
  const { itemCount } = useCart();
  const { connected } = useSocket();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user) return;
    notificationAPI.getAll({ isRead: false, limit: 1 })
      .then(({ data }) => setUnread(data.data.unreadCount || 0))
      .catch(() => {});
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/menu?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="topbar-menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <MdMenu />
        </button>
        <h1 className="topbar-title">{title || 'Dashboard'}</h1>
      </div>

      <form className="topbar-search" onSubmit={handleSearch}>
        <MdSearch className="search-icon" />
        <input
          type="text"
          placeholder="Search menu..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="search-input"
        />
      </form>

      <div className="topbar-right">
        {/* Connection status */}
        <div className={`conn-dot${connected ? ' online' : ' offline'}`} title={connected ? 'Live' : 'Offline'}>
          {connected ? <MdWifi /> : <MdWifiOff />}
        </div>

        {/* Cart - customer only */}
        {user?.role === 'customer' && (
          <button className="topbar-icon-btn" onClick={() => navigate('/cart')} aria-label="Cart">
            <MdShoppingCart />
            {itemCount > 0 && <span className="icon-badge">{itemCount}</span>}
          </button>
        )}

        {/* Notifications */}
        <button className="topbar-icon-btn" onClick={() => navigate('/notifications')} aria-label="Notifications">
          <MdNotifications />
          {unread > 0 && <span className="icon-badge">{unread > 9 ? '9+' : unread}</span>}
        </button>

        {/* Avatar */}
        <button className="topbar-avatar" onClick={() => navigate('/profile')}>
          {user?.avatar?.url
            ? <img src={user.avatar.url} alt={user.name} />
            : <span>{user?.name?.[0]?.toUpperCase()}</span>
          }
        </button>
      </div>
    </header>
  );
}
