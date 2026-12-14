import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import FormField from './FormField';
import Icon from './Icon';

/** Password input with an accessible show/hide toggle. */
export default function PasswordField(props) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <Icon icon={visible ? EyeOff : Eye} size="sm" />
        </button>
      }
    />
  );
}
