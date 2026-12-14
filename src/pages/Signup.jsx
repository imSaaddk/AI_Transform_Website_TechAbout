import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight } from 'lucide-react';
import AuthCard from '../components/auth/AuthCard';
import PasswordStrength from '../components/auth/PasswordStrength';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import FormField from '../components/ui/FormField';
import Icon from '../components/ui/Icon';
import PasswordField from '../components/ui/PasswordField';
import useDocumentMeta from '../hooks/useDocumentMeta';
import useForm from '../hooks/useForm';
import { siteConfig } from '../config/site';
import { registerUser } from '../utils/api';
import { email, matchesField, minLength, required, strongPassword } from '../utils/validation';

const initialValues = { name: '', email: '', password: '', confirmPassword: '', terms: false };

const schema = {
  name: [required('Please enter your full name.'), minLength(2, 'Name must be at least 2 characters.')],
  email: [required('Please enter your email address.'), email()],
  password: [
    required('Please create a password.'),
    minLength(8, 'Password must be at least 8 characters.'),
    strongPassword(),
  ],
  confirmPassword: [required('Please confirm your password.'), matchesField('password', 'Passwords do not match.')],
  terms: [required('Please accept the Terms of Service and Privacy Policy to continue.')],
};

const REDIRECT_DELAY_MS = 1500;

export default function Signup() {
  useDocumentMeta({
    title: 'Sign up',
    description: `Create your free ${siteConfig.name} account and start using AI tools for your business today.`,
  });

  const navigate = useNavigate();
  const { values, register, handleChange, handleBlur, getError, handleSubmit, status, submitError } = useForm(
    initialValues,
    schema
  );
  const termsError = getError('terms');

  // After a successful signup, redirect to the homepage.
  useEffect(() => {
    if (status !== 'success') return undefined;
    const timer = setTimeout(() => navigate('/'), REDIRECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [status, navigate]);

  return (
    <AuthCard
      title="Create your account"
      subtitle="Get started for free in just a few steps."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="focus-ring rounded font-semibold text-primary-700 hover:underline dark:text-primary-300"
          >
            Log in
          </Link>
        </>
      }
    >
      {status === 'success' && (
        <Alert title="Account created!" className="mb-6">
          Welcome to {siteConfig.name}. Redirecting you now…
        </Alert>
      )}
      {status === 'error' && (
        <Alert variant="error" title="We couldn't create your account" className="mb-6">
          {submitError || 'Please try again in a moment.'}
        </Alert>
      )}

      <form noValidate onSubmit={handleSubmit(async (values) => {
        return registerUser(values);
      })} className="space-y-5">
        <FormField id="signup-name" label="Full name" autoComplete="name" required {...register('name')} />
        <FormField
          id="signup-email"
          label="Work email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
          {...register('email')}
        />
        <div>
          <PasswordField
            id="signup-password"
            label="Password"
            autoComplete="new-password"
            hint="At least 8 characters, including a letter and a number."
            required
            {...register('password')}
          />
          <PasswordStrength password={values.password} />
        </div>
        <PasswordField
          id="signup-confirm-password"
          label="Confirm password"
          autoComplete="new-password"
          required
          {...register('confirmPassword')}
        />

        {/* Terms checkbox */}
        <div>
          <div className="flex items-start gap-3">
            <input
              id="signup-terms"
              name="terms"
              type="checkbox"
              checked={values.terms}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={termsError ? true : undefined}
              aria-describedby={termsError ? 'signup-terms-error' : undefined}
              className="focus-ring mt-0.5 h-4 w-4 flex-none rounded accent-primary-600"
            />
            <label htmlFor="signup-terms" className="text-sm text-slate-700 dark:text-slate-300">
              I agree to the Terms of Service and Privacy Policy.
            </label>
          </div>
          {termsError && (
            <p id="signup-terms-error" className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700 dark:text-red-400">
              <Icon icon={AlertCircle} size="sm" className="flex-none" />
              {termsError}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={status === 'submitting'}
          rightIcon={status === 'submitting' ? undefined : ArrowRight}
          disabled={status === 'success'}
        >
          {status === 'submitting' ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthCard>
  );
}
