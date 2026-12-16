import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import ErrorBox from '../components/common/ErrorBox.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={redirectTo} replace />;

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const authenticated = isRegister
        ? await register(form.name, form.email, form.password)
        : await login(form.email, form.password);
      toast.success(
        isRegister ? `Your account is ready, ${authenticated.name}.` : `Good to see you again, ${authenticated.name}.`,
        isRegister ? 'Account created' : 'Logged in'
      );
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
      toast.error(err.message, isRegister ? 'Registration failed' : 'Login failed');
      setBusy(false);
    }
  };

  return (
    <div className="auth card">
      <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
      <p className="muted">{isRegister ? 'Register to rent books and track your due dates.' : 'Log in to manage your cart and rentals.'}</p>
      {error && <ErrorBox message={error} />}
      <form onSubmit={handleSubmit} noValidate>
        {isRegister && (
          <label className="field"><span>Full name</span>
            <input value={form.name} onChange={handleChange('name')} autoComplete="name" required />
          </label>
        )}
        <label className="field"><span>Email</span>
          <input type="email" value={form.email} onChange={handleChange('email')} autoComplete="email" required />
        </label>
        <label className="field"><span>Password</span>
          <input type="password" value={form.password} onChange={handleChange('password')} autoComplete={isRegister ? 'new-password' : 'current-password'} required />
          {isRegister && <small className="muted">At least 8 characters, with a letter and a number.</small>}
        </label>
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}
        </button>
      </form>
      <p className="small center">
        {isRegister ? (
          <>Already registered? <Link to="/login" state={location.state}>Log in</Link></>
        ) : (
          <>New here? <Link to="/register" state={location.state}>Create an account</Link></>
        )}
      </p>
    </div>
  );
}

export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
