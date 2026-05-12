import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { login } from '../utils/auth';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { response, data } = await api.login(email, password);
      if (response.ok) {
        login(data.token, data.user);
        onLogin(data.user);
        navigate('/dashboard');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="LOGIN_CONTAINER">
      <div className="LOGIN_BOX">
        <h1 className="LOGIN_TITLE">SkyShield SOC</h1>
        <p className="LOGIN_SUBTITLE">Security Operations Center</p>
        <form onSubmit={handleSubmit}>
          <div className="FORM_GROUP">
            <label className="FORM_LABEL" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="FORM_INPUT"
              placeholder="admin@skyshield.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="FORM_GROUP">
            <label className="FORM_LABEL" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="FORM_INPUT"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="BTNN_PRIMARY" disabled={isLoading}>
            {isLoading ? 'Authenticating...' : 'Sign In'}
          </button>
          {error && <div className="ERROR_MSG">{error}</div>}
        </form>
      </div>
    </div>
  );
}

export default Login;
