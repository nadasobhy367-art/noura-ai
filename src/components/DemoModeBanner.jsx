import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { DEMO_ROLE_ROUTES, DEMO_STRINGS, isDemoMode, startDemoSession } from '../utils/demoData';

const ROLES = ['doctor', 'nurse', 'patient', 'admin'];

/**
 * A slim strip shown on every screen while the visitor is in demo mode.
 * It says plainly that the data is sample data, lets them jump between the four
 * role dashboards, and takes them back out to the login screen.
 */
const DemoModeBanner = () => {
  const { user, logout } = useAuth();
  const { isArabic } = useLanguage();
  const navigate = useNavigate();
  const text = isArabic ? DEMO_STRINGS.ar : DEMO_STRINGS.en;

  if (!isDemoMode() || !user) return null;

  const switchRole = role => {
    if (role === user.role) {
      navigate(DEMO_ROLE_ROUTES[role], { replace: true });
      return;
    }
    // Store the demo session for the new role, then reload so every screen
    // starts cleanly as that role.
    startDemoSession(role);
    window.location.hash = `#${DEMO_ROLE_ROUTES[role]}`;
    window.location.reload();
  };

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[1200] border-t-2 border-amber-600 bg-amber-400 text-amber-950 shadow-[0_-4px_18px_rgba(0,0,0,0.18)]"
      role="status"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-3 py-2 text-xs sm:text-sm">
        <span className="rounded bg-amber-950 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-amber-50">
          {text.badge}
        </span>
        <span className="font-semibold">{text.bannerNotice}</span>

        <span className="flex items-center gap-1">
          <span className="hidden font-semibold sm:inline">{text.bannerSwitch}</span>
          {ROLES.map(role => (
            <button
              key={role}
              type="button"
              onClick={() => switchRole(role)}
              className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${
                user.role === role
                  ? 'bg-amber-950 text-amber-50'
                  : 'bg-amber-100/80 text-amber-950 hover:bg-amber-50'
              }`}
            >
              {text.roleNames[role]}
            </button>
          ))}
        </span>

        <button
          type="button"
          onClick={logout}
          className="rounded-full border border-amber-950 px-2.5 py-1 text-xs font-bold text-amber-950 transition hover:bg-amber-950 hover:text-amber-50"
        >
          {text.exit}
        </button>
      </div>
    </div>
  );
};

export default DemoModeBanner;
