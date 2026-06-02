import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import useNotifications from '../../hooks/useNotifications';
import { Bell, Menu, User, Check } from 'lucide-react';

interface TopNavProps {
  onMenuClick: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onMenuClick }) => {
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 text-white">
      {/* Left side: Menu trigger (mobile) and Portal status */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-lg lg:hidden hover:bg-slate-800 text-slate-400 hover:text-white"
        >
          <Menu className="w-6 h-6" />
        </button>
        <span className="hidden md:inline-block text-sm text-slate-400">
          Working Space / <span className="text-white font-medium">Dashboard</span>
        </span>
      </div>

      {/* Right side: Action items */}
      <div className="flex items-center gap-4">
        {/* Notifications Icon with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-bold text-white bg-indigo-600 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 mt-2 w-80 z-20 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 bg-slate-800/50">
                  <h3 className="font-semibold text-sm">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-700/50">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div 
                        key={n.id} 
                        className={`p-3 text-xs transition-colors hover:bg-slate-750/30 ${!n.isRead ? 'bg-indigo-950/20' : ''}`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <p className="font-semibold text-slate-200">{n.title}</p>
                          {!n.isRead && (
                            <button 
                              onClick={() => markAsRead(n.id)}
                              className="text-indigo-400 hover:text-indigo-300"
                              title="Mark as read"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="mt-1 text-slate-400 leading-normal">{n.message}</p>
                        <p className="mt-2 text-[10px] text-slate-500">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Vertical Divider */}
        <div className="w-px h-6 bg-slate-800" />

        {/* User profile identifier */}
        {user && (
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-sm font-medium text-slate-300">
              {user.firstName}
            </span>
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400">
              <User className="w-4 h-4" />
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
export default TopNav;
