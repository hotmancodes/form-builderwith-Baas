import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Login = ({ onClose }) => {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = isSignUp ? await signUp(email, password) : await signIn(email, password);

    if (result.error) {
      setError(result.error.message || 'Authentication failed');
    } else {
      if (onClose) onClose();
    }

    setLoading(false);
  };

  return (
    <div className="fb-auth-overlay">
      <div className="fb-auth-modal">
        <button className="fb-auth-close" onClick={onClose}>×</button>
        <h2>{isSignUp ? 'Sign Up' : 'Sign In'}</h2>
        <p className="fb-auth-subtitle">
          {isSignUp
            ? 'Create an account to edit forms'
            : 'Sign in to access edit mode'}
        </p>
        <form onSubmit={handleSubmit}>
          <div className="fb-auth-field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="your@email.com"
            />
          </div>
          <div className="fb-auth-field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              minLength={6}
            />
          </div>
          {error && <div className="fb-error">{error}</div>}
          <button
            type="submit"
            className="fb-submit-btn"
            disabled={loading}
          >
            {loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>
        <div className="fb-auth-switch">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="fb-auth-link"
          >
            {isSignUp
              ? 'Already have an account? Sign in'
              : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;

