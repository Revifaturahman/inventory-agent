import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Package,
  Boxes,
  ClipboardCheck,
  ShoppingCart,
  Menu,
  X,
  Warehouse,
} from 'lucide-react';
import api from '../services/api';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/categories', label: 'Categories', icon: Layers },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/variants', label: 'Variants', icon: Boxes },
  { path: '/stock-opnames', label: 'Stock Opname', icon: ClipboardCheck },
  { path: '/purchases', label: 'Purchases', icon: ShoppingCart },
];

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isApiOnline, setIsApiOnline] = useState(null);
  const location = useLocation();

  // Check backend health
  useEffect(() => {
    let isMounted = true;
    async function checkHealth() {
      try {
        await api.getHealth();
        if (isMounted) setIsApiOnline(true);
      } catch (err) {
        if (isMounted) setIsApiOnline(false);
      }
    }
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Close sidebar on route change on mobile
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Determine page title
  const currentNav = NAV_ITEMS.find(
    (item) => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
  );
  const pageTitle = currentNav ? currentNav.label : 'Inventory Management';

  return (
    <div className="app-layout">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo-icon">
            <Warehouse size={20} />
          </div>
          <div className="sidebar-title">
            Inventory Agent
            <span>Management System</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <span>v1.0.0</span>
          <span>PostgreSQL + Prisma</span>
        </div>
      </aside>

      {/* Main Wrapper */}
      <div className="main-wrapper">
        <header className="top-header">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle menu"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="header-title">{pageTitle}</h1>
          </div>

          <div className="header-right">
            <div className="api-status-pill">
              <span className={`status-dot ${isApiOnline === true ? 'online' : isApiOnline === false ? 'offline' : ''}`} />
              <span>{isApiOnline === true ? 'Backend API Online' : isApiOnline === false ? 'API Offline' : 'Connecting...'}</span>
            </div>
          </div>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
