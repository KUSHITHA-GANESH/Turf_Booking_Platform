import { 
  LayoutDashboard, CalendarCheck, Trophy, Users, 
  IndianRupee, BarChart3, Settings, LogOut, X 
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useNavigate } from 'react-router-dom';

interface SidebarProps {
  activeSection: string;
  setActiveSection: (sec: string) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export default function AdminSidebar({ 
  activeSection, 
  setActiveSection, 
  mobileOpen, 
  setMobileOpen 
}: SidebarProps) {
  const { logout } = useAdmin();
  const navigate = useNavigate();

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Slot Bookings', icon: CalendarCheck },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'registrations', label: 'Registrations', icon: Users },
    { id: 'pricing', label: 'Pricing', icon: IndianRupee },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin', { replace: true });
  };

  const handleItemClick = (id: string) => {
    setActiveSection(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#111916] border-r border-primary/10 select-none text-left">
      
      {/* Brand Header */}
      <div className="p-6 border-b border-primary/10 flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-display text-2xl tracking-wider text-[#E8F5E9]">
            TURF<span className="text-primary">ZONE</span>
          </span>
          <span className="text-[10px] font-mono uppercase tracking-[2px] text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded w-max font-bold">
            ADMIN PANEL
          </span>
        </div>
        {mobileOpen && (
          <button 
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1.5 rounded-lg border border-primary/20 text-primary hover:bg-primary/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer text-left border-l-4 ${
                isActive
                  ? 'border-primary bg-primary/10 text-primary font-bold'
                  : 'border-transparent text-[#6B7C72] hover:text-primary hover:bg-primary/5'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout Footer */}
      <div className="p-4 border-t border-primary/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer text-left"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span>Logout</span>
        </button>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-[220px] fixed inset-y-0 left-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs md:hidden z-40"
        />
      )}

      {/* Mobile Sidebar Slide-In */}
      <aside
        className={`fixed inset-y-0 left-0 w-[220px] h-screen bg-[#111916] z-50 transform md:hidden transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
