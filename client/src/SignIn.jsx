import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { roleHomes, useAuth } from './auth.jsx';
import { Arrow, PageState, usePageTitle } from './ui.jsx';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fields = ['email', 'password'];

function returnDestination(search) {
  const requested = new URLSearchParams(search).get('next');
  if (!requested?.startsWith('/') || requested.startsWith('//') || requested.includes('\\')) return null;
  const url = new URL(requested, window.location.origin);
  if (url.origin !== window.location.origin) return null;
  const pathname = url.pathname.toLowerCase();
  const role = Object.keys(roleHomes).find((key) => pathname === roleHomes[key] || pathname.startsWith(roleHomes[key] + '/'));
  return role ? { role, to: url.pathname + url.search + url.hash } : null;
}

function validate({ email, password }) {
  const issues = {};
  if (!email) issues.email = 'Enter your email address or demo ID.';
  else if (email.length > 254 || (!emailPattern.test(email) && !/^\d$/.test(email))) {
    issues.email = 'Enter an email address or a one-digit demo ID.';
  }
  if (!password) issues.password = 'Enter your password.';
  else if (Array.from(password).length > 128) issues.password = 'Use a password of 128 characters or fewer.';
  return issues;
}

function SignInForm({ signIn, returning, sessionExpired }) {
  usePageTitle('Sign in');
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const form = useRef(null);
  const pendingRequest = useRef(null);

  useEffect(() => () => pendingRequest.current?.abort(), []);

  function edit(event) {
    const { name, value } = event.target;
    setCredentials((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setMessage('');
  }

  function focusError(issues) {
    const first = fields.find((name) => issues[name]);
    if (first) form.current?.elements.namedItem(first)?.focus();
  }

  async function submit(event) {
    event.preventDefault();
    if (pendingRequest.current) return;
    const input = { email: credentials.email.trim(), password: credentials.password };
    const issues = validate(input);
    setErrors(issues);
    setMessage('');
    if (Object.keys(issues).length) {
      focusError(issues);
      return;
    }

    const controller = new AbortController();
    pendingRequest.current = controller;
    setPending(true);
    try {
      await signIn(input, controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) {
        const fieldErrors = error.fields ?? {};
        setErrors(fieldErrors);
        setMessage(error.message);
        focusError(fieldErrors);
      }
    } finally {
      pendingRequest.current = null;
      if (!controller.signal.aborted) setPending(false);
    }
  }

  return (
    <section className="auth-page" aria-labelledby="sign-in-heading">
      <div className="auth-header">
        <Link className="text-link" to="/">Back to campaign</Link>
        <h1 id="sign-in-heading">Sign in</h1>
        <p>{returning
          ? 'Sign in to continue to the page you were trying to open.'
          : 'Use your ClubFlow account to open your workspace.'}</p>
        {sessionExpired && <p className="notice" role="status">Your session has expired. Sign in again to continue.</p>}
      </div>
      <div className="auth-body">
      <form className="sign-in-form" ref={form} noValidate onSubmit={submit} aria-busy={pending}>
        <div className="field">
          <label htmlFor="email">Email address or demo ID</label>
          <input id="email" name="email" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={credentials.email}
            onChange={edit} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
          {errors.email && <p className="field-error" id="email-error" role="alert">{errors.email}</p>}
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required
            value={credentials.password} onChange={edit} aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined} />
          {errors.password && <p className="field-error" id="password-error" role="alert">{errors.password}</p>}
        </div>
        {message && <p className="form-error" role="alert">{message}</p>}
        <div className="sign-in-action">
          <button className="button" type="submit" disabled={pending}>
            {pending ? 'Signing in…' : 'Sign in'} {!pending && <Arrow />}
          </button>
          <span role="status" className="visually-hidden">{pending ? 'Signing in, please wait.' : ''}</span>
        </div>
      </form>
      <aside className="auth-workspaces" aria-labelledby="auth-workspaces-heading">
        <h2 id="auth-workspaces-heading">What you can do after signing in</h2>
        <dl>
          <div><dt>Applicant</dt><dd>Apply for a position and track your application.</dd></div>
          <div><dt>Executive</dt><dd>Run the recruitment campaign and publish results.</dd></div>
          <div><dt>Interviewer</dt><dd>View assigned interviews and submit assessments.</dd></div>
        </dl>
      </aside>
      </div>
    </section>
  );
}

export function SignIn() {
  const { search } = useLocation();
  const { user, checking, signIn, sessionExpired } = useAuth();
  const returning = returnDestination(search);
  if (checking) return <PageState title="Checking session" kind="loading" />;
  if (user) {
    if (returning?.role === user.role) return <Navigate to={returning.to} replace />;
    return <Navigate to={roleHomes[user.role]} replace state={returning ? { restrictedRoute: true } : undefined} />;
  }
  return <SignInForm signIn={signIn} returning={Boolean(returning)} sessionExpired={sessionExpired} />;
}
