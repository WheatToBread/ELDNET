import { useState } from 'react';
import AuthLayout from '../components/AuthLayout.jsx';
import { apiFetch, errorMessage, setToken, toUser } from '../services/api.js';

const MAX = 50;

export default function Register({ onBack, onRegistered }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState('');

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  async function handleRegister(event) {
  event.preventDefault();
  setMessage('');
  if (form.password !== form.confirmPassword) {
    setMessage('Passwords do not match.');
    return;
  }
  setLoading(true);
  try {
    const { ok, data } = await apiFetch('/api/auth/register', { method: 'POST', body: form });
    if (!ok) {
      setMessage(errorMessage(data, 'Registration failed.'));
      return;
    }
    setToken(data.token);
    onRegistered(toUser(data));
  } catch {
    setMessage('Cannot reach the server. Is the backend running?');
  } finally {
    setLoading(false);
  }
}

  return (
    <AuthLayout>
      <section aria-labelledby="register-heading" className="auth-panel">
        <div className="auth-form-heading">
          <h1 id="register-heading" className="break-words text-2xl font-bold text-ink sm:text-3xl">Create Account</h1>
          <p className="mt-2 text-sm text-gray-600 sm:text-base">Bring your books.</p>
        </div>
        <form onSubmit={handleRegister}>
          <div className="mb-4">
            <label htmlFor="register-name" className="mb-2 block text-sm font-medium text-gray-700">Full Name</label>
            <input id="register-name" type="text" value={form.fullName} onChange={(e) => updateField('fullName', e.target.value)} required
              maxLength={MAX} autoComplete="name" placeholder="Enter your full name"
              className="min-h-12 w-full min-w-0 rounded-none border border-gray-300 bg-white px-4 py-3 text-base outline-none focus:border-ink focus:ring-2 focus:ring-ink/20" />
          </div>
          <div className="mb-4">
            <label htmlFor="register-email" className="mb-2 block text-sm font-medium text-gray-700">School Email</label>
            <input id="register-email" type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} required
              maxLength={MAX} autoComplete="email" placeholder="Enter your school email"
              className="min-h-12 w-full min-w-0 rounded-none border border-gray-300 bg-white px-4 py-3 text-base outline-none focus:border-ink focus:ring-2 focus:ring-ink/20" />
          </div>
          <div className="mb-4">
            <label htmlFor="register-password" className="mb-2 block text-sm font-medium text-gray-700">Password</label>
            <div className="relative min-w-0">
              <input id="register-password" type={showPassword ? 'text' : 'password'} value={form.password}
                onChange={(e) => updateField('password', e.target.value)} maxLength={MAX} minLength={8}
                autoComplete="new-password" placeholder="Create a password" required
                className="min-h-12 w-full min-w-0 rounded-none border border-gray-300 bg-white px-4 py-3 pr-20 text-base outline-none focus:border-ink focus:ring-2 focus:ring-ink/20" />
              <button type="button" aria-pressed={showPassword} aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-1 min-h-11 cursor-pointer rounded-none px-3 text-sm font-semibold text-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-ink">{showPassword ? 'Hide' : 'Show'}</button>
            </div>
          </div>
          <div className="mb-6">
            <label htmlFor="register-confirm-password" className="mb-2 block text-sm font-medium text-gray-700">Confirm Password</label>
            <div className="relative min-w-0">
              <input id="register-confirm-password" type={showConfirmPassword ? 'text' : 'password'}
                value={form.confirmPassword} onChange={(e) => updateField('confirmPassword', e.target.value)}
                maxLength={MAX} minLength={8} autoComplete="new-password" placeholder="Confirm your password" required
                className="min-h-12 w-full min-w-0 rounded-none border border-gray-300 bg-white px-4 py-3 pr-20 text-base outline-none focus:border-ink focus:ring-2 focus:ring-ink/20" />
              <button type="button" aria-pressed={showConfirmPassword} aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute inset-y-0 right-1 min-h-11 cursor-pointer rounded-none px-3 text-sm font-semibold text-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-ink">{showConfirmPassword ? 'Hide' : 'Show'}</button>
            </div>
          </div>
<button type="submit" disabled={loading} className="min-h-12 w-full cursor-pointer rounded-none bg-carbon py-3 font-semibold text-white transition hover:bg-carbon/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">{loading ? 'Creating account…' : 'Register'}</button>        </form>
        {message && <p role="status" className="mt-4 break-words text-center text-sm text-ink">{message}</p>}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">Already have an account?</p>
          <button type="button" onClick={onBack} className="min-h-11 cursor-pointer rounded-none px-3 py-2 font-semibold text-ink hover:underline focus-visible:outline-2 focus-visible:outline-ink">Back to Login</button>
        </div>
      </section>
    </AuthLayout>
  );
}