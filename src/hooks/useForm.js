import { useCallback, useMemo, useState } from 'react';
import { validate } from '../utils/validation';

/**
 * Lightweight form state + validation hook.
 *
 * - Errors are computed from the schema on every change, but only shown for fields
 *   the user has visited (blurred) or after a submit attempt.
 * - On an invalid submit, focus moves to the first invalid field.
 *
 * NOTE: define `initialValues` and `schema` outside the component so they are stable.
 */
export default function useForm(initialValues, schema) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [submitError, setSubmitError] = useState(''); // user-facing message, set only for rate limits

  const errors = useMemo(() => validate(values, schema), [values, schema]);

  const handleChange = useCallback((event) => {
    const { name, type, value, checked } = event.target;
    setValues((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }, []);

  const handleBlur = useCallback((event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  }, []);

  const getError = (name) => (touched[name] ? errors[name] : undefined);

  /** Spread onto <FormField> / inputs: name, value, handlers, and visible error. */
  const register = (name) => ({
    name,
    value: values[name] ?? '',
    onChange: handleChange,
    onBlur: handleBlur,
    error: getError(name),
  });

  const handleSubmit = (onValid) => async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.keys(schema);

    setTouched(Object.fromEntries(fields.map((field) => [field, true])));

    const firstInvalid = fields.find((field) => errors[field]);
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid)?.focus();
      return;
    }

    setStatus('submitting');
    try {
      await onValid(values);
      setStatus('success');
    } catch (error) {
      setSubmitError(error?.name === 'RateLimitError' ? error.message : '');
      setStatus('error');
    }
  };

  const reset = useCallback(() => {
    setValues(initialValues);
    setTouched({});
    setStatus('idle');
    setSubmitError('');
  }, [initialValues]);

  return { values, status, submitError, getError, register, handleChange, handleBlur, handleSubmit, reset };
}
