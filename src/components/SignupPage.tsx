import React, { useState } from 'react';
import busIconUrl from '/bus-icon.svg'; // 👈 1. Import the SVG as a URL

interface SignupPageProps {
  onSwitchToLogin: () => void;
}

const SignupPage: React.FC<SignupPageProps> = ({ onSwitchToLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setError('');
    console.log('Signing up with:', { email, password });
    alert('Signup successful! (Demo)');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          {/* 👇 2. Use a standard <img> tag */}
          <img src={busIconUrl} alt="On Time Logo" className="auth-logo" />
          <h1 className="auth-title">Create an Account</h1>
          <p className="auth-subtitle">Get started with real-time bus tracking.</p>
        </div>

        <form onSubmit={handleSignup} className="auth-form">
          {error && <p className="auth-error">{error}</p>}
          
          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="confirm-password">Confirm Password</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="auth-button">
            Sign Up
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <button onClick={onSwitchToLogin} className="switch-link">
              Log In
            </button>
          </p>
        </div>
      </div>

      <style>{`
        .auth-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background-color: #f9fafb;
          padding: 1rem;
        }
        .auth-card {
          width: 100%;
          max-width: 400px;
          background-color: white;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
          padding: 2rem;
        }
        .auth-header {
          text-align: center;
          margin-bottom: 1.5rem;
        }
        .auth-logo {
          width: 50px;
          height: 50px;
          margin: 0 auto 1rem auto;
        }
        .auth-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1f2937;
        }
        .auth-subtitle {
          color: #6b7280;
          margin-top: 0.5rem;
        }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .input-group {
          display: flex;
          flex-direction: column;
        }
        .input-group label {
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: #374151;
        }
        .input-group input {
          padding: 0.75rem 1rem;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .input-group input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
        }
        .auth-button {
          padding: 0.75rem;
          border: none;
          border-radius: 8px;
          background-color: #3b82f6;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s;
          margin-top: 1rem;
        }
        .auth-button:hover {
          background-color: #2563eb;
        }
        .auth-error {
          color: #ef4444;
          background-color: #fee2e2;
          padding: 0.75rem;
          border-radius: 8px;
          text-align: center;
        }
        .auth-footer {
          margin-top: 1.5rem;
          text-align: center;
          color: #6b7280;
        }
        .switch-link {
          background: none;
          border: none;
          color: #3b82f6;
          font-weight: 600;
          cursor: pointer;
        }
        .switch-link:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};

export default SignupPage;
