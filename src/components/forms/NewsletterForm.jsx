import { useId, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import Button from '../ui/Button';
import { inputClass } from '../ui/formStyles';
import { validateEmail } from '../../utils/validation';
import { subscribeToNewsletter } from '../../utils/api';

/** Footer newsletter signup with inline email validation. */
export default function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const inputRef = useRef(null);
  const inputId = useId();
  const errorId = `${inputId}-error`;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const message = validateEmail(email);
    if (message) {
      setError(message);
      inputRef.current?.focus();
      return;
    }

    setError('');
    setStatus('submitting');
    try {
      await subscribeToNewsletter(email.trim());
      setStatus('success');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setError(err?.name === 'RateLimitError' ? err.message : '');
    }
  };

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Subscribe to our newsletter</h3>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Product updates, AI tips, and new tools — straight to your inbox.
      </p>
      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-3">
        <label htmlFor={inputId} className="sr-only">
          Email address
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError('');
            if (status !== 'idle') setStatus('idle');
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={inputClass(Boolean(error))}
        />
        {error && (
          <p id={errorId} className="text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
        <Button type="submit" fullWidth loading={status === 'submitting'} rightIcon={Send}>
          Subscribe
        </Button>
        <p role="status" aria-live="polite" className="text-sm">
          {status === 'success' && (
            <span className="text-emerald-700 dark:text-emerald-400">Thanks for subscribing! Please check your inbox.</span>
          )}
          {status === 'error' && !error && (
            <span className="text-red-700 dark:text-red-400">Something went wrong. Please try again.</span>
          )}
        </p>
      </form>
    </div>
  );
}
