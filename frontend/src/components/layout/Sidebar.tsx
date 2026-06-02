import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const adminLinks = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/admin/customers', label: 'Customers', icon: '👥' },
    { path: '/admin/extinguishers', label: 'Fire Extinguishers', icon: '🧯' },
    { path: '/admin/notifications', label: 'Notifications', icon: '🔔' },
    { path: '/admin/reports', label: 'Reports', icon: '📈' },
    { path: '/admin/profile', label: 'Profile', icon: '⚙️' },
  ];

  const customerLinks = [
    { path: '/customer/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/customer/extinguishers', label: 'My Extinguishers', icon: '🧯' },
    { path: '/customer/notifications', label: 'Notifications', icon: '🔔' },
    { path: '/customer/profile', label: 'Profile', icon: '👤' },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen fixed left-0 top-16">
      <nav className="p-4 space-y-1">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-red-50 text-red-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="text-xl">{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
