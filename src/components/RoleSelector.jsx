import React, { useState } from 'react';

export default function RoleSelector({
  currentRole,
  setCurrentRole,
  selectedDate,
  setSelectedDate,
  notifications,
  clearNotifications,
  isDoctorAuthenticated,
  setIsDoctorAuthenticated
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const roles = [
    { id: 'admin', name: 'Admin Staff', icon: '📝' },
    { id: 'doctor', name: 'Doctor / Director', icon: '🩺' },
    { id: 'hr', name: 'HR / Staff Mgr', icon: '👥' }
  ];

  const unreadCount = notifications.length;

  return (
    <header className="app-header">
      <div className="brand-section">
        <div className="brand-logo">S</div>
        <div className="brand-text">
          <h1>Suraksha Hospital</h1>
          <p>Care & Integrity</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        {/* Date Filter */}
        <div className="date-filter-container" style={{ marginBottom: 0 }}>
          <span className="form-label" style={{ marginRight: '4px' }}>Date:</span>
          <input
            type="date"
            className="date-picker-input"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        {/* Role Toggles */}
        <div className="role-switcher-container">
          {roles.map((role) => (
            <button
              key={role.id}
              className={`role-btn ${currentRole === role.id ? 'active' : ''}`}
              onClick={() => {
                if (role.id === 'doctor') {
                  if (isDoctorAuthenticated) {
                    setCurrentRole('doctor');
                  } else {
                    setErrorMsg('');
                    setUsername('');
                    setPassword('');
                    setShowLoginModal(true);
                  }
                } else {
                  setCurrentRole(role.id);
                }
                setDropdownOpen(false);
              }}
            >
              <span>{role.icon}</span>
              <span>{role.name}</span>
            </button>
          ))}
        </div>

        {/* Doctor's Notification Center */}
        {currentRole === 'doctor' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              className="role-btn"
              style={{
                background: 'var(--danger-glow)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                color: '#fca5a5',
                padding: '6px 12px',
                borderRadius: '16px',
                fontSize: '11px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer'
              }}
              onClick={() => {
                setCurrentRole('admin');
                setIsDoctorAuthenticated(false);
                sessionStorage.removeItem('is_doctor_logged_in');
              }}
              title="Lock and Log Out"
            >
              🔒 Logout Doctor
            </button>
            
            <div className="notification-bell-container">
              <button
                className="bell-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                title="Notifications"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                {unreadCount > 0 && <div className="bell-badge">{unreadCount}</div>}
              </button>

              {dropdownOpen && (
                <div className="dropdown-panel">
                  <div className="dropdown-header">
                    <span>Payment Notifications</span>
                    {unreadCount > 0 && (
                      <button className="dropdown-clear-btn" onClick={() => {
                        clearNotifications();
                        setDropdownOpen(false);
                      }}>
                        Clear All
                      </button>
                    )}
                  </div>
                  <div className="dropdown-list">
                    {notifications.length === 0 ? (
                      <div className="empty-state" style={{ padding: '20px 10px' }}>
                        <p style={{ fontSize: '11px', margin: 0 }}>No new notifications</p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div key={notif.id} className="dropdown-item">
                          <div className="dropdown-item-title">💰 Payment Logged</div>
                          <div className="dropdown-item-desc">
                            <strong>{notif.patientName}</strong> paid{' '}
                            <strong>₹{Number(notif.amount).toLocaleString('en-IN')}</strong> via{' '}
                            <span style={{ textTransform: 'capitalize' }}>{notif.paymentMode}</span>
                          </div>
                          <div className="dropdown-item-time">{notif.time}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Doctor Login Modal overlay */}
      {showLoginModal && (
        <div className="login-modal-overlay">
          <div className="login-modal-content">
            <button
              className="login-modal-close"
              onClick={() => setShowLoginModal(false)}
            >
              &times;
            </button>
            <h2 className="card-title" style={{ borderBottom: 'none', marginBottom: '8px' }}>
              <span>🩺</span> Doctor / Director Login
            </h2>
            
            <div className="login-tip">
              <strong>Demo Credentials:</strong><br />
              Username: <code style={{color: '#fff'}}>doctor</code><br />
              Password: <code style={{color: '#fff'}}>doctor123</code>
            </div>

            {errorMsg && (
              <div style={{
                color: 'var(--danger)',
                background: 'var(--danger-glow)',
                border: '1px solid rgba(244, 63, 94, 0.2)',
                borderRadius: '8px',
                padding: '10px',
                fontSize: '12px',
                marginBottom: '16px',
                fontWeight: '500'
              }}>
                ❌ {errorMsg}
              </div>
            )}

            <form onSubmit={(e) => {
              e.preventDefault();
              if (username === 'doctor' && password === 'doctor123') {
                setIsDoctorAuthenticated(true);
                sessionStorage.setItem('is_doctor_logged_in', 'true');
                setCurrentRole('doctor');
                setShowLoginModal(false);
              } else {
                setErrorMsg('Invalid username or password');
              }
            }}>
              <div className="form-group">
                <label className="form-label" htmlFor="doctorUsername">Username</label>
                <input
                  type="text"
                  id="doctorUsername"
                  className="form-input"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="doctorPassword">Password</label>
                <input
                  type="password"
                  id="doctorPassword"
                  className="form-input"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                🔑 Authenticate & Enter
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
