import { Moon, Sun } from 'lucide-react';
import Icon from './Icon';
import { useTheme } from '../../context/ThemeContext';

/** Toggles between light and dark mode (defaults to the system preference). */
export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = `Switch to ${isDark ? 'light' : 'dark'} mode`;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`focus-ring inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white ${className}`}
    >
      <Icon icon={isDark ? Sun : Moon} />
    </button>
  );
}
