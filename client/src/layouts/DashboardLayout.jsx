import React, { useState, useContext } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Sparkles, 
  History, 
  MessageSquare, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X,
  Shirt,
  Camera,
  Heart
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Generate Outfit', path: '/generate', icon: Sparkles },
    { name: 'Photo Stylist', path: '/photo-stylist', icon: Camera },
    { name: 'Outfit History', path: '/history', icon: History },
    { name: 'AI Stylist Chat', path: '/chat', icon: MessageSquare },
    { name: 'Virtual Wardrobe', path: '/wardrobe', icon: Heart },
    { name: 'Profile', path: '/profile', icon: UserIcon },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-zinc-950/80 backdrop-blur-xl border-r border-zinc-900">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-zinc-900/60">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Shirt className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-wide bg-gradient-to-r from-indigo-200 via-purple-200 to-white bg-clip-text text-transparent">
            StyleGen AI
          </h1>
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Digital Stylist</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600/20 to-purple-600/10 border-l-2 border-indigo-500 text-indigo-200'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-400' : 'text-zinc-400 group-hover:text-zinc-200'}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Panel footer */}
      <div className="p-4 border-t border-zinc-900/80 bg-zinc-950/40">
        <div className="flex items-center gap-3 p-2 rounded-lg mb-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-white text-sm">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-zinc-200 truncate">{user?.name || 'User'}</p>
            <p className="text-[11px] text-zinc-500 truncate">{user?.email || 'user@example.com'}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg border border-red-950/40 hover:border-red-900/60 bg-red-950/10 hover:bg-red-950/20 text-red-400 hover:text-red-300 text-xs font-semibold tracking-wide transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          Logout Session
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-darkBg flex relative">
      {/* Background radial glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-indigo-600/5 bg-glow-sphere -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] rounded-full bg-purple-600/5 bg-glow-sphere -z-10 pointer-events-none"></div>

      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 flex-shrink-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <div className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${mobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)}></div>
        <div className={`fixed inset-y-0 left-0 w-64 max-w-xs transition-transform duration-300 transform ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <SidebarContent />
        </div>
      </div>

      {/* Main panel */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top bar for mobile */}
        <header className="md:hidden flex items-center justify-between px-6 py-4 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <Shirt className="w-5 h-5 text-indigo-500" />
            <h1 className="font-bold text-base tracking-wide text-zinc-100">StyleGen AI</h1>
          </div>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Page content view */}
        <main className="flex-1 px-4 py-6 md:p-8 lg:p-10 max-w-7xl w-full mx-auto overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
