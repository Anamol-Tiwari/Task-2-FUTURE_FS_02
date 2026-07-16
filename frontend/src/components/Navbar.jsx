import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

export default function Navbar({ onMenuClick, title }) {
  const { admin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 bg-white/80 dark:bg-background/80 backdrop-blur px-4 lg:px-6 h-16">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden h-9 w-9 rounded-lg border border-slate-300 dark:border-slate-600 flex items-center justify-center"
          onClick={onMenuClick}
          aria-label="Toggle menu"
        >
          ☰
        </button>
        <h1 className="font-semibold text-lg text-slate-900 dark:text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="h-9 w-9 rounded-lg border border-slate-300 dark:border-slate-600 flex items-center justify-center text-sm"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700">
          <div className="h-8 w-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">
            {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{admin?.name}</p>
          </div>
          <button onClick={logout} className="text-xs text-slate-400 hover:text-danger ml-2" title="Log out">
            ⏻
          </button>
        </div>
      </div>
    </header>
  );
}
