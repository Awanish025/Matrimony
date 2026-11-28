import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  HeartHandshake,
  Search,
  Bell,
  MessageSquare,
  LayoutDashboard,
  Shield,
  LogOut,
  UserCheck,
  Heart,
  Crown,
  Settings,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { closeMobileMenu, toggleMobileMenu } from '../../store/slices/uiSlice.js';
import { logoutUser } from '../../store/slices/authSlice.js';
import { BRAND } from '../../data/constants.js';
import { Button } from '../common/Button.jsx';

const PUBLIC_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Search Profiles', to: '/search' },
  { label: 'How It Works', to: '/#how-it-works', hash: 'how-it-works' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

const MEMBER_NAV_LINKS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Search', to: '/search', icon: Search },
  { label: 'Interests', to: '/interests', icon: Heart },
  { label: 'Shortlists', to: '/shortlists', icon: UserCheck },
  { label: 'Messages', to: '/messages', icon: MessageSquare },
  { label: 'Membership', to: '/membership', icon: Crown },
];

export function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const mobileMenuOpen = useSelector((state) => state.ui.mobileMenuOpen);
  const { isAuthenticated, user, unreadNotifications } = useSelector((state) => state.auth);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    dispatch(closeMobileMenu());
  }, [location.pathname, location.hash, dispatch]);

  const handleHashNavigation = (e, item) => {
    if (!item.hash) return;
    e.preventDefault();
    dispatch(closeMobileMenu());
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(item.hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(item.hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Signed out safely.');
    navigate('/');
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-gold-300/40 bg-cream-50/95 shadow-sm backdrop-blur-md'
          : 'border-b border-cream-200/80 bg-cream-50/90 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="group flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-maroon-800 to-maroon-950 text-gold-300 shadow-sm ring-1 ring-gold-400/40 transition group-hover:scale-105">
            <HeartHandshake className="h-6 w-6" />
          </div>
          <div>
            <span className="block font-display text-xl font-bold leading-none tracking-tight text-maroon-900 sm:text-2xl">
              {BRAND.name}
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-gold-700 sm:block">
              {BRAND.tagline}
            </span>
          </div>
        </Link>

        {!isAuthenticated ? (
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary Navigation">
            {PUBLIC_NAV_LINKS.map((item) =>
              item.hash ? (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={(e) => handleHashNavigation(e, item)}
                  className="text-sm font-medium text-stone-700 transition hover:text-maroon-800"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    `text-sm font-medium transition ${
                      isActive
                        ? 'text-maroon-800 underline decoration-gold-500 decoration-2 underline-offset-8'
                        : 'text-stone-700 hover:text-maroon-800'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>
        ) : (
          <nav className="hidden items-center gap-5 lg:flex" aria-label="Member Navigation">
            {MEMBER_NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'text-maroon-800 underline decoration-gold-500 decoration-2 underline-offset-8'
                      : 'text-stone-700 hover:text-maroon-800'
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-full border border-gold-400 bg-gold-50 px-3 py-1 text-xs font-bold text-maroon-900 ${
                    isActive ? 'ring-2 ring-maroon-700' : ''
                  }`
                }
              >
                <Shield className="h-3.5 w-3.5 text-maroon-800" />
                Admin
              </NavLink>
            )}
          </nav>
        )}

        <div className="hidden items-center gap-2.5 lg:flex">
          {!isAuthenticated ? (
            <>
              <Link to="/search" aria-label="Quick Search">
                <Button variant="ghost" size="sm" className="text-maroon-800">
                  <Search className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Register Free
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/notifications"
                className="relative rounded-xl border border-cream-300 bg-white p-2 text-maroon-800 transition hover:bg-cream-100"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-maroon-700 px-1 text-[10px] font-bold text-white">
                    {unreadNotifications > 99 ? '99+' : unreadNotifications}
                  </span>
                )}
              </Link>
              <Link to="/profile/wizard">
                <Button variant="outline" size="sm">
                  Edit Profile
                </Button>
              </Link>
              <Link
                to="/settings"
                className="rounded-xl border border-cream-300 bg-white p-2 text-stone-700 transition hover:text-maroon-800"
                aria-label="Account Settings"
              >
                <Settings className="h-4 w-4" />
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} title="Logout">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => dispatch(toggleMobileMenu())}
          className="inline-flex items-center justify-center rounded-xl border border-cream-300 p-2 text-maroon-900 transition hover:bg-cream-200 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-cream-300 bg-cream-50 px-4 py-4 shadow-lg lg:hidden">
          <nav className="flex flex-col space-y-2">
            {!isAuthenticated ? (
              PUBLIC_NAV_LINKS.map((item) =>
                item.hash ? (
                  <a
                    key={item.label}
                    href={item.to}
                    onClick={(e) => handleHashNavigation(e, item)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-cream-200/70 hover:text-maroon-900"
                  >
                    {item.label}
                  </a>
                ) : (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    className={({ isActive }) =>
                      `rounded-xl px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-maroon-50 text-maroon-900 font-semibold'
                          : 'text-stone-700 hover:bg-cream-200/70 hover:text-maroon-900'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                )
              )
            ) : (
              <>
                {MEMBER_NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-maroon-50 text-maroon-900 font-semibold'
                          : 'text-stone-700 hover:bg-cream-200/70'
                      }`
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                ))}
                <NavLink to="/notifications" className="rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700">
                  Notifications {unreadNotifications > 0 ? `(${unreadNotifications})` : ''}
                </NavLink>
                <NavLink to="/profile/wizard" className="rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700">
                  Edit Profile Wizard
                </NavLink>
                <NavLink to="/settings" className="rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700">
                  Settings & Privacy
                </NavLink>
                {user?.role === 'admin' && (
                  <NavLink to="/admin" className="rounded-xl bg-gold-100 px-3 py-2.5 text-sm font-bold text-maroon-900">
                    Admin Panel
                  </NavLink>
                )}
              </>
            )}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-cream-300 pt-4">
            {!isAuthenticated ? (
              <>
                <Link to="/login">
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" className="w-full">
                    Register Free
                  </Button>
                </Link>
              </>
            ) : (
              <Button variant="outline" className="col-span-2 w-full" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
