import React, { useState } from 'react';
import busIconUrl from '/bus-icon.svg';

// We'll pass functions from App.tsx to handle view switching
interface LoginPageProps {
  onSwitchToSignup: () => void;
  onLoginSuccess: () => void;
  onDriverLoginSuccess: () => void; // 👈 1. Add the new prop
}

const LoginPage: React.FC<LoginPageProps> = ({ onSwitchToSignup, onLoginSuccess, onDriverLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (email && password) {
      // 👇 2. Add logic to check for the driver's email
      if (email.toLowerCase() === 'driver@college.edu') {
        alert('Driver login successful! (Demo)');
        onDriverLoginSuccess(); // Call the driver-specific function
      } else {
  // alert removed: Login successful! (Demo)
        onLoginSuccess(); // Call the regular student login function
      }
    } else {
      setError('Please enter a valid email and password.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <img src={busIconUrl} alt="On Time Logo" className="auth-logo" />
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Log in to track your bus in real-time.</p>
        </div>

        <form onSubmit={handleLogin} className="auth-form">
          {error && <p className="auth-error">{error}</p>}
          
          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@college.edu or driver@college.edu"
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

          <button type="submit" className="auth-button">
            Log In
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <button onClick={onSwitchToSignup} className="switch-link">
              Sign Up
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

export default LoginPage;
