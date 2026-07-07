import React, { useState } from 'react';

// Date utility functions relative to the selected date
const parseDate = (dateStr) => {
  const parts = dateStr.split('-');
  return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
};

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getThisWeekRange = (selectedDateStr) => {
  const d = parseDate(selectedDateStr);
  const day = d.getDay(); // 0 = Sunday, 1 = Monday, ...
  const diffToMonday = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diffToMonday));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { start: formatDate(monday), end: formatDate(sunday) };
};

const getLastWeekRange = (selectedDateStr) => {
  const week = getThisWeekRange(selectedDateStr);
  const mon = parseDate(week.start);
  mon.setDate(mon.getDate() - 7);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  return { start: formatDate(mon), end: formatDate(sun) };
};

const getLastMonthRange = (selectedDateStr) => {
  const parts = selectedDateStr.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // 0-indexed month of selectedDate
  const prevMonthFirstDay = new Date(year, month - 1, 1);
  const prevMonthLastDay = new Date(year, month, 0); // last day of prev month
  return { start: formatDate(prevMonthFirstDay), end: formatDate(prevMonthLastDay) };
};

export default function DashboardTab({
  bills,
  expenses,
  selectedDate,
  staff,
  setStaff,
  attendance
}) {
  const [timeRange, setTimeRange] = useState('daily'); // daily, thisWeek, lastWeek, lastMonth

  // Calculate active range relative to selectedDate
  const activeRange = (() => {
    if (timeRange === 'daily') {
      return { start: selectedDate, end: selectedDate };
    } else if (timeRange === 'thisWeek') {
      return getThisWeekRange(selectedDate);
    } else if (timeRange === 'lastWeek') {
      return getLastWeekRange(selectedDate);
    } else if (timeRange === 'lastMonth') {
      return getLastMonthRange(selectedDate);
    }
    return { start: selectedDate, end: selectedDate };
  })();

  // Filter bills and expenses based on active date range
  const filteredBills = bills.filter(b => b.date >= activeRange.start && b.date <= activeRange.end);
  const filteredExpenses = expenses.filter(e => e.date >= activeRange.start && e.date <= activeRange.end);

  // Wage calculation helper for single staff member
  const getStaffPayrollForRange = (member) => {
    const memberLogs = attendance.filter(
      (a) => a.staffId === member.id && a.date >= activeRange.start && a.date <= activeRange.end
    );
    const presentCount = memberLogs.filter((a) => a.status === 'present').length;
    const overtimeCount = memberLogs.filter((a) => a.status === 'overtime').length;
    const halfdayCount = memberLogs.filter((a) => a.status === 'halfday').length;
    const paidLeaveCount = memberLogs.filter((a) => a.status === 'paid_leave').length;
    const absentCount = memberLogs.filter((a) => a.status === 'absent').length;

    // Net Paid Days = Present (1.0) + Overtime (1.25) + Half Day (0.5) + Paid Leave (1.0)
    const paidDays = presentCount + (overtimeCount * 1.25) + (halfdayCount * 0.5) + paidLeaveCount;
    const dailyRate = member.dailyRate || 1000;
    const salaryDue = paidDays * dailyRate;

    return {
      present: presentCount,
      overtime: overtimeCount,
      halfday: halfdayCount,
      paidLeave: paidLeaveCount,
      absent: absentCount,
      paidDays,
      salaryDue
    };
  };

  // Calculate total payroll for all staff
  const staffPayrollList = staff.map(s => ({
    member: s,
    payroll: getStaffPayrollForRange(s)
  }));

  const totalStaffPayroll = staffPayrollList.reduce((sum, item) => sum + item.payroll.salaryDue, 0);

  // Calculations (Expenses = Physical logged expenses + dynamic payroll)
  const totalCollections = filteredBills.reduce((sum, b) => sum + b.amount, 0);
  const physicalExpensesTotal = filteredExpenses.reduce((sum, e) => sum + e.cost, 0);
  const totalExpenses = physicalExpensesTotal + totalStaffPayroll;
  const netIncome = totalCollections - totalExpenses;
  const isProfit = netIncome >= 0;

  // Breakdown of Payments
  const paymentBreakdown = filteredBills.reduce((acc, b) => {
    acc[b.paymentMode] = (acc[b.paymentMode] || 0) + b.amount;
    return acc;
  }, { phonepe: 0, gpay: 0, cash: 0, card: 0 });

  // Breakdown of Expenses
  const expenseBreakdown = filteredExpenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.cost;
    return acc;
  }, {});

  // Add "Staff Salaries" category to expense breakdown for visual completeness
  if (totalStaffPayroll > 0) {
    expenseBreakdown['Staff Salaries'] = (expenseBreakdown['Staff Salaries'] || 0) + totalStaffPayroll;
  }

  // Handle staff rate inline changes
  const handleRateChange = (id, newRate) => {
    const rateNum = Number(newRate);
    if (isNaN(rateNum) || rateNum < 0) return;
    setStaff((prev) => prev.map(s => s.id === id ? { ...s, dailyRate: rateNum } : s));
  };

  // Percent calculation helper
  const getPercentage = (value, total) => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  return (
    <div className="tab-content" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      {/* Date Header Info & Range Selector */}
      <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '20px' }}>
            🏥 Performance Analysis
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {timeRange === 'daily' ? 'Daily financial statement' : 'Financial summary'} for Suraksha Hospital
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
          {/* Segmented Controls */}
          <div style={{ display: 'flex', background: 'rgba(13, 19, 38, 0.6)', border: '1px solid var(--border-light)', borderRadius: '30px', padding: '3px' }}>
            {[
              { id: 'daily', label: 'Daily' },
              { id: 'thisWeek', label: 'This Week' },
              { id: 'lastWeek', label: 'Last Week' },
              { id: 'lastMonth', label: 'Last Month' }
            ].map((range) => (
              <button
                type="button"
                key={range.id}
                onClick={() => setTimeRange(range.id)}
                style={{
                  background: timeRange === range.id ? 'var(--accent-clinical)' : 'transparent',
                  color: timeRange === range.id ? '#fff' : 'var(--text-secondary)',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '20px',
                  fontSize: '11px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              >
                {range.label}
              </button>
            ))}
          </div>

          {/* Active Range Dates */}
          <div style={{ fontSize: '12px', color: 'var(--accent-clinical)', fontWeight: '600' }}>
            {timeRange === 'daily' ? (
              <span>Date: {selectedDate}</span>
            ) : (
              <span>Range: {activeRange.start} to {activeRange.end}</span>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        {/* Collections */}
        <div className="stat-card green">
          <div className="stat-label">Total Collections</div>
          <div className="stat-value text-success">
            ₹{totalCollections.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="stat-sub">{filteredBills.length} Patient invoices in period</div>
        </div>

        {/* Expenses */}
        <div className="stat-card rose">
          <div className="stat-label">Total Spent</div>
          <div className="stat-value text-danger">
            ₹{totalExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="stat-sub">{filteredExpenses.length} Expense logs in period</div>
        </div>

        {/* Profit or Loss */}
        <div className={`stat-card ${isProfit ? 'green' : 'rose'}`} style={{ boxShadow: isProfit ? '0 0 20px rgba(16, 185, 129, 0.15)' : '0 0 20px rgba(244, 63, 94, 0.15)' }}>
          <div className="stat-label">Net {isProfit ? 'Profit' : 'Loss'}</div>
          <div className="stat-value" style={{ color: isProfit ? 'var(--success)' : 'var(--danger)' }}>
            {isProfit ? '+' : ''}₹{netIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="stat-sub">
            {isProfit ? 'Operating with surplus margin' : 'Operating deficit detected'}
          </div>
        </div>
      </div>

      {/* Breakdown Graphs (Pure CSS Progress Bars) */}
      <div className="layout-grid" style={{ gridTemplateColumns: '1fr' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
          {/* Mobile layouts can split side-by-side on desktop */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
            
            {/* Left Breakdown: Collections Mode */}
            <div className="glass-card">
              <h2 className="card-title">
                <span>📊</span> Payment Collection Channels
              </h2>
              {totalCollections === 0 ? (
                <div className="empty-state" style={{ padding: '20px' }}>
                  <p>No billing collections to display.</p>
                </div>
              ) : (
                <div>
                  {/* PhonePe */}
                  <div className="progress-bar-container">
                    <div className="progress-label-row">
                      <span>PhonePe</span>
                      <span>
                        ₹{paymentBreakdown.phonepe.toLocaleString('en-IN')} ({getPercentage(paymentBreakdown.phonepe, totalCollections)}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill indigo"
                        style={{ width: `${getPercentage(paymentBreakdown.phonepe, totalCollections)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Google Pay */}
                  <div className="progress-bar-container">
                    <div className="progress-label-row">
                      <span>Google Pay</span>
                      <span>
                        ₹{paymentBreakdown.gpay.toLocaleString('en-IN')} ({getPercentage(paymentBreakdown.gpay, totalCollections)}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill teal"
                        style={{ width: `${getPercentage(paymentBreakdown.gpay, totalCollections)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Cash */}
                  <div className="progress-bar-container">
                    <div className="progress-label-row">
                      <span>Direct Cash</span>
                      <span>
                        ₹{paymentBreakdown.cash.toLocaleString('en-IN')} ({getPercentage(paymentBreakdown.cash, totalCollections)}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill green"
                        style={{ width: `${getPercentage(paymentBreakdown.cash, totalCollections)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Card */}
                  <div className="progress-bar-container">
                    <div className="progress-label-row">
                      <span>Credit/Debit Card</span>
                      <span>
                        ₹{paymentBreakdown.card.toLocaleString('en-IN')} ({getPercentage(paymentBreakdown.card, totalCollections)}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${getPercentage(paymentBreakdown.card, totalCollections)}%`,
                          background: 'linear-gradient(90deg, var(--warning), #fcd34d)'
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Breakdown: Expenses by Category */}
            <div className="glass-card">
              <h2 className="card-title">
                <span>💸</span> Expenses Distribution
              </h2>
              {totalExpenses === 0 ? (
                <div className="empty-state" style={{ padding: '20px' }}>
                  <p>No logged expenses to display.</p>
                </div>
              ) : (
                <div>
                  {Object.keys(expenseBreakdown).map((category, idx) => {
                    const cost = expenseBreakdown[category];
                    const percent = getPercentage(cost, totalExpenses);
                    const barColors = ['teal', 'indigo', 'green'];
                    const colorClass = barColors[idx % barColors.length];

                    return (
                      <div key={category} className="progress-bar-container">
                        <div className="progress-label-row">
                          <span>{category}</span>
                          <span>
                            ₹{cost.toLocaleString('en-IN')} ({percent}%)
                          </span>
                        </div>
                        <div className="progress-track">
                          <div
                            className={`progress-fill ${colorClass}`}
                            style={{ width: `${percent}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
          </div>
        </div>
      </div>

      {/* Staff Payroll Ledger Card */}
      <div className="glass-card" style={{ marginTop: '20px' }}>
        <h2 className="card-title">
          <span>👥</span> Staff Payroll Ledger
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
          Salary details calculated dynamically based on attendance logs in the selected period. 
          Present pays **1.0x**, Overtime pays **1.25x** (incentive bonus), Half Day pays **0.5x**, and Paid Leave pays **1.0x** the daily rate. 
          *Edit the input box directly to customize/update daily wages.*
        </p>

        {staff.length === 0 ? (
          <div className="empty-state">
            <p>No staff members registered in the system yet.</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Designation</th>
                  <th style={{ textAlign: 'right', width: '130px' }}>Daily Rate (₹)</th>
                  <th style={{ textAlign: 'center' }}>Attendance (P | OT | HD | PL | A)</th>
                  <th style={{ textAlign: 'center', width: '100px' }}>Paid Days</th>
                  <th style={{ textAlign: 'right', width: '150px' }}>Net Salary Owed</th>
                </tr>
              </thead>
              <tbody>
                {staffPayrollList.map(({ member, payroll }) => {
                  return (
                    <tr key={member.id}>
                      <td style={{ fontWeight: '600' }}>{member.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{member.role}</td>
                      <td style={{ textAlign: 'right' }}>
                        <input
                          type="number"
                          value={member.dailyRate || 0}
                          onChange={(e) => handleRateChange(member.id, e.target.value)}
                          style={{
                            background: 'rgba(0,0,0,0.3)',
                            border: '1px solid var(--border-light)',
                            color: '#fff',
                            borderRadius: '6px',
                            width: '90px',
                            padding: '4px 8px',
                            textAlign: 'right',
                            fontSize: '13px',
                            display: 'inline-block',
                            margin: 0
                          }}
                          min="0"
                          title="Edit daily wage rate"
                        />
                      </td>
                      <td style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-secondary)' }}>
                        <span style={{ color: 'var(--success)', fontWeight: '600' }}>{payroll.present}</span>
                        <span style={{ margin: '0 4px', color: 'rgba(255,255,255,0.1)' }}>|</span>
                        <span style={{ color: 'var(--accent-teal)', fontWeight: '600' }}>{payroll.overtime}</span>
                        <span style={{ margin: '0 4px', color: 'rgba(255,255,255,0.1)' }}>|</span>
                        <span style={{ color: 'var(--warning)', fontWeight: '600' }}>{payroll.halfday}</span>
                        <span style={{ margin: '0 4px', color: 'rgba(255,255,255,0.1)' }}>|</span>
                        <span style={{ color: '#06b6d4', fontWeight: '600' }}>{payroll.paidLeave}</span>
                        <span style={{ margin: '0 4px', color: 'rgba(255,255,255,0.1)' }}>|</span>
                        <span style={{ color: 'var(--danger)' }}>{payroll.absent}</span>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: '700', color: 'var(--accent-clinical)' }}>
                        {payroll.paidDays}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: '700', color: 'var(--success)', fontSize: '14px' }}>
                        ₹{payroll.salaryDue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px' }}>
          <span style={{ color: 'var(--text-secondary)', marginRight: '10px' }}>Total Payroll Expense:</span>
          <strong style={{ color: 'var(--success)', fontSize: '16px' }}>
            ₹{totalStaffPayroll.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </strong>
        </div>
      </div>
    </div>
  );
}
