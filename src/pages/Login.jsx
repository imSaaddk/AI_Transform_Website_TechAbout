import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import AuthCard from '../components/auth/AuthCard';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import FormField from '../components/ui/FormField';
import PasswordField from '../components/ui/PasswordField';
import useDocumentMeta from '../hooks/useDocumentMeta';
import useForm from '../hooks/useForm';
import { siteConfig } from '../config/site';
import { loginUser } from '../utils/api';
import { email, required } from '../utils/validation';

const initialValues = { email: '', password: '', remember: false };

const schema = {
  email: [required('Please enter your email address.'), email()],
  password: [required('Please enter your password.')],
};

const REDIRECT_DELAY_MS = 1500;

export default function Login() {
  useDocumentMeta({
    title: 'Log in',
    description: `Log in to your ${siteConfig.name} account to access your AI tools and workspaces.`,
  });

  const navigate = useNavigate();
  const { values, register, handleChange, handleSubmit, status, submitError } = useForm(initialValues, schema);

  // After a successful login, redirect to the homepage.
  useEffect(() => {
    if (status !== 'success') return undefined;
    const timer = setTimeout(() => navigate('/'), REDIRECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [status, navigate]);

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to continue to your workspace."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/signup"
            className="focus-ring rounded font-semibold text-primary-700 hover:underline dark:text-primary-300"
          >
            Sign up for free
          </Link>
        </>
      }
    >
      {status === 'success' && (
        <Alert title="Logged in successfully" className="mb-6">
          Redirecting you now…
        </Alert>
      )}
      {status === 'error' && (
        <Alert variant="error" title="We couldn't log you in" className="mb-6">
          {submitError || 'Please check your details and try again.'}
        </Alert>
      )}

      <form noValidate onSubmit={handleSubmit(loginUser)} className="space-y-5">
        <FormField
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
          {...register('email')}
        />
        <PasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          required
          {...register('password')}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="login-remember" className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              id="login-remember"
              name="remember"
              type="checkbox"
              checked={values.remember}
              onChange={handleChange}
              className="focus-ring h-4 w-4 rounded accent-primary-600"
            />
            Remember me
          </label>
          <Link
            to="/contact"
            className="focus-ring rounded text-sm font-medium text-primary-700 hover:underline dark:text-primary-300"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={status === 'submitting'}
          leftIcon={LogIn}
          disabled={status === 'success'}
        >
          {status === 'submitting' ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </AuthCard>
  );
}
