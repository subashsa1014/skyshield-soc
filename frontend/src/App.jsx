import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { isLoggedIn, logout, getUser } from './utils/auth';

function Header({ user, onLogout }) {
  return (
    <header className="HEADER_BAR">
      <div className="LOGO_TEXT">
        <span className="LOGO_ICON">🛡️</span>
        SkyShield SOC
      </div>
      <div className="HEADER_RIGHT">
        <span className="USER_INFO">
          {user.email}
          <span className="USER_ROLE">{user.role}</span>
        </span>
        <button className="BTNN_OUTLINE" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

function ProtectedRoute({ children }) {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (isLoggedIn()) {
      setUser(getUser());
    }
  }, []);

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  const handleLogin = (userData) => {
    setUser(userData);
  };

  return (
    <>      <Routes>
        <Route
          path="/login"
          element={
            isLoggedIn() ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div className="APP_LAYOUT">
                <Header user={user} onLogout={handleLogout} />
                <Dashboard />
              </div>
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            isLoggedIn() ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
          }
        />
      </Routes>
    </>
  );
}

export default App;
