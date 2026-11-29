import { useState } from 'react';
import AuthLayout from '../components/AuthLayout.jsx';

const MAX = 50;

export default function Login({ onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');

  function handleLogin(event) {
    event.preventDefault();
    setMessage("Sign-in isn't connected yet.");
  }

  return (
    <AuthLayout>
      <section aria-labelledby="login-heading" className="auth-panel">
        <div className="auth-form-heading">
          <h1 id="login-heading" className="break-words text-3xl font-bold text-ink sm:text-4xl">Sign in.</h1>
          <p className="mt-2 text-sm text-gray-600 sm:text-base">UniBook Exchange</p>
        </div>
        <p className="mb-6 text-sm leading-6 text-gray-600 sm:text-base">Your reading list awaits.</p>

        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label htmlFor="login-email" className="mb-2 block text-sm font-medium text-gray-700">School Email</label>
            <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              maxLength={MAX} autoComplete="email" required placeholder="Enter your school email"
              className="min-h-12 w-full min-w-0 rounded-none border border-gray-300 bg-white px-4 py-3 text-base outline-none focus:border-ink focus:ring-2 focus:ring-ink/20" />
          </div>
          <div className="mb-6">
            <label htmlFor="login-password" className="mb-2 block text-sm font-medium text-gray-700">Password</label>
            <div className="relative min-w-0">
              <input id="login-password" type={showPassword ? 'text' : 'password'}
                value={password} onChange={(e) => setPassword(e.target.value)} maxLength={MAX}
                autoComplete="current-password" required placeholder="Enter your password"
                className="min-h-12 w-full min-w-0 rounded-none border border-gray-300 bg-white px-4 py-3 pr-20 text-base outline-none focus:border-ink focus:ring-2 focus:ring-ink/20" />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword} onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-1 min-h-11 cursor-pointer rounded-none px-3 text-sm font-semibold text-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-ink">
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <button type="submit" className="min-h-12 w-full cursor-pointer rounded-none bg-carbon py-3 font-semibold text-white transition hover:bg-carbon/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">Sign in</button>
        </form>
        {message && <p role="status" className="mt-4 break-words text-center text-sm text-ink">{message}</p>}
        <div className="mt-6 text-center">
          <p className="mb-3 text-sm text-gray-600">Don't have an account yet?</p>
          <button type="button" onClick={onRegister} className="min-h-12 w-full cursor-pointer rounded-none border-2 border-ink px-3 py-3 font-semibold text-ink transition hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">Create account</button>
        </div>
      </section>
    </AuthLayout>
  );
}