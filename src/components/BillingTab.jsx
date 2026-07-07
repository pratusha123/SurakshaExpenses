import React, { useState } from 'react';

export default function BillingTab({
  role,
  bills,
  addBill,
  deleteBill,
  selectedDate
}) {
  const [patientName, setPatientName] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('phonepe');
  const [showAllDates, setShowAllDates] = useState(false);

  const paymentModes = [
    { id: 'phonepe', name: 'PhonePe', color: 'badge phonepe' },
    { id: 'gpay', name: 'Google Pay', color: 'badge gpay' },
    { id: 'cash', name: 'Direct Cash', color: 'badge cash' },
    { id: 'card', name: 'Credit/Debit Card', color: 'badge card' }
  ];

  // Filter bills by date unless "Show All" is checked
  const filteredBills = bills.filter((bill) => {
    if (showAllDates) return true;
    return bill.date === selectedDate;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientName.trim() || !amount || isNaN(amount) || Number(amount) <= 0) {
      alert('Please enter a valid patient name and positive billing amount.');
      return;
    }

    addBill({
      id: Date.now().toString(),
      patientName: patientName.trim(),
      amount: Number(amount),
      paymentMode,
      date: selectedDate
    });

    setPatientName('');
    setAmount('');
  };

  const totalRevenue = filteredBills.reduce((sum, bill) => sum + bill.amount, 0);

  return (
    <div className="tab-content">
      <div className="layout-grid">
        {/* Admin Form Section */}
        {role === 'admin' ? (
          <div className="glass-card">
            <h2 className="card-title">
              <span>💳</span> Log In-Patient Bill Payment
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="patientName">Patient Name</label>
                <input
                  type="text"
                  id="patientName"
                  className="form-input"
                  placeholder="e.g. Ramesh Kumar, Sunita Sharma"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="amount">Amount Paid (₹)</label>
                  <input
                    type="number"
                    id="amount"
                    className="form-input"
                    placeholder="Bill amount in rupees"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    min="1"
                    step="any"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="paymentMode">Payment Channel</label>
                  <select
                    id="paymentMode"
                    className="form-select"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                  >
                    <option value="phonepe">PhonePe</option>
                    <option value="gpay">Google Pay</option>
                    <option value="cash">Direct Cash</option>
                    <option value="card">Credit/Debit Card</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Submit Payment to Doctor
              </button>
            </form>
          </div>
        ) : (
          <div className="glass-card">
            <h2 className="card-title">
              <span>🩺</span> Doctor's Ledger Mode
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Viewing inpatient billing logs submitted by administrative staff. You will receive dynamic floating alert notifications at the top of the screen as new payments are logged in real-time.
            </p>
            <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', color: 'var(--accent-indigo)', fontWeight: '600', textTransform: 'uppercase' }}>Active Billing Date</div>
              <div style={{ fontSize: '16px', fontWeight: '700', marginTop: '4px' }}>
                {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>
          </div>
        )}

        {/* Bills List Section */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <h2 className="card-title" style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
              <span>📋</span> In-Patient Billing List {showAllDates ? '(All Dates)' : `(${selectedDate})`}
            </h2>

            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={showAllDates}
                onChange={(e) => setShowAllDates(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
              Show All History
            </label>
          </div>

          {filteredBills.length === 0 ? (
            <div className="empty-state">
              <svg
                className="empty-icon"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <p>No billing logs recorded for this period.</p>
              {role === 'admin' && <p style={{ fontSize: '12px', marginTop: '4px', color: 'var(--text-muted)' }}>Use the form on the left to submit a payment record.</p>}
            </div>
          ) : (
            <>
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      {showAllDates && <th>Date</th>}
                      <th>Patient Name</th>
                      <th>Payment Channel</th>
                      <th style={{ textAlign: 'right' }}>Amount Paid</th>
                      {role === 'admin' && <th style={{ textAlign: 'center' }}>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBills.map((bill) => {
                      const modeInfo = paymentModes.find(m => m.id === bill.paymentMode) || { name: bill.paymentMode, color: 'badge' };
                      return (
                        <tr key={bill.id}>
                          {showAllDates && <td style={{ color: 'var(--text-secondary)' }}>{bill.date}</td>}
                          <td style={{ fontWeight: '500' }}>{bill.patientName}</td>
                          <td>
                            <span className={modeInfo.color}>
                              {modeInfo.name}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right', fontWeight: '600', color: 'var(--success)' }}>
                            ₹{bill.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          {role === 'admin' && (
                            <td style={{ textAlign: 'center' }}>
                              <button
                                onClick={() => deleteBill(bill.id)}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: 'var(--danger)',
                                  cursor: 'pointer',
                                  padding: '4px'
                                }}
                                title="Delete Record"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <polyline points="3 6 5 6 21 6"></polyline>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px' }}>
                <span style={{ color: 'var(--text-secondary)', marginRight: '10px' }}>Total Collections:</span>
                <strong style={{ color: 'var(--success)', fontSize: '16px' }}>
                  ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </strong>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
