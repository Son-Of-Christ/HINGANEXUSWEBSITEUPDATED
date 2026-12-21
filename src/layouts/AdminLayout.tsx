import { useState, type ReactNode } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Sprout,
  LayoutDashboard,
  Newspaper,
  MessageSquareQuote,
  Handshake,
  Briefcase,
  Home,
  Settings,
  Users,
  FileText,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Loader2,
  GraduationCap,
  Cpu,
  UserCog,
  History,
  Stethoscope,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { hasPermission } from '@/lib/permissions';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/partnerships', icon: Handshake, label: 'Partnerships', permission: 'view_partnerships' },
  { to: '/admin/testimonials', icon: MessageSquareQuote, label: 'Testimonials', permission: 'add_content' },
  { to: '/admin/news', icon: Newspaper, label: 'News', permission: 'add_content' },
  { to: '/admin/services', icon: Briefcase, label: 'Services', permission: 'add_content' },
  { to: '/admin/homepage', icon: Home, label: 'Homepage', permission: 'edit_content' },
  { to: '/admin/team', icon: Users, label: 'Team', permission: 'add_content' },
  { to: '/admin/careers', icon: GraduationCap, label: 'Careers', permission: 'add_content' },
  { to: '/admin/trainings', icon: Cpu, label: 'Trainings', permission: 'add_content' },
  { to: '/admin/baza-agronome', icon: Stethoscope, label: 'BazaAgronome', adminOnly: true },
  { to: '/admin/users', icon: UserCog, label: 'Users', adminOnly: true },
  { to: '/admin/activity', icon: History, label: 'Activity' },
  { to: '/admin/messages', icon: FileText, label: 'Messages', permission: 'view_messages' },
  { to: '/admin/settings', icon: Settings, label: 'Settings', adminOnly: true },
] as {
  to: string;
  icon: typeof LayoutDashboard;
  label: string;
  end?: boolean;
  adminOnly?: boolean;
  permission?: 'view_partnerships' | 'view_messages' | 'add_content' | 'edit_content';
}[];

export function AdminLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    navigate('/admin/login');
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-400 text-white">
          <Sprout className="h-4.5 w-4.5 h-5 w-5" />
        </span>
        <div>
          <p className="font-display text-sm font-bold text-white">HINGANEXUS</p>
          <p className="text-[11px] text-gray-400">Admin Dashboard</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin navigation">
        {navItems
          .filter((item) => {
            if (item.adminOnly && profile?.role !== 'admin') return false;
            if (item.permission && !hasPermission(profile, item.permission)) return false;
            return true;
          })
          .map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-400/15 text-primary-300'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              )
            }
          >
            <item.icon className="h-4.5 w-4.5 h-5 w-5 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-gray-400 hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-5 w-5" />
          View Website
        </Link>
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10"
        >
          {signingOut ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogOut className="h-5 w-5" />}
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-dark-900 lg:block">
        {sidebar}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between bg-dark-900 px-4 lg:hidden">
        <div className="flex items-center gap-2 text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-400">
            <Sprout className="h-4 w-4" />
          </span>
          <span className="font-display font-bold">Admin</span>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <>
          <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-dark-900 lg:hidden">{sidebar}</aside>
        </>
      ) : null}

      <div className="lg:pl-64">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-gray-400">
                Welcome back
              </p>
              <h1 className="font-display text-xl font-bold text-dark-900">
                {profile?.full_name || profile?.email || 'Administrator'}
              </h1>
            </div>
            <span className="badge bg-primary-50 text-primary-700 capitalize">
              {profile?.role ?? 'admin'}
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
