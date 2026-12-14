import { getPasswordStrength } from '../../utils/validation';

const BAR_COLORS = ['bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-emerald-500'];

/** Visual + textual password strength indicator. */
export default function PasswordStrength({ password }) {
  if (!password) return null;

  const { score, label } = getPasswordStrength(password);

  return (
    <div className="mt-2">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              index < score ? BAR_COLORS[score - 1] : 'bg-slate-200 dark:bg-slate-700'
            }`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400" aria-live="polite">
        Password strength: <span className="font-semibold">{label}</span>
      </p>
    </div>
  );
}
