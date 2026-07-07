import React, { useState, useEffect } from 'react';

export default function ExpensesTab({
  role,
  expenses,
  addExpense,
  deleteExpense,
  selectedDate,
  setSelectedDate
}) {
  const [itemName, setItemName] = useState('');
  const [cost, setCost] = useState('');
  const [category, setCategory] = useState('Medical Supplies');
  const [showAllDates, setShowAllDates] = useState(false);

  // Report filter states
  const [reportRange, setReportRange] = useState('1month'); // 1week, 15days, 1month, custom, all
  const [reportStartDate, setReportStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [reportEndDate, setReportEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Fetch expenses matching selected report range
  const getReportExpenses = () => {
    const today = new Date();
    return expenses.filter((exp) => {
      const expDate = new Date(exp.date);
      expDate.setHours(0, 0, 0, 0);

      if (reportRange === '1week') {
        const threshold = new Date();
        threshold.setDate(today.getDate() - 7);
        threshold.setHours(0, 0, 0, 0);
        return expDate >= threshold;
      }
      if (reportRange === '15days') {
        const threshold = new Date();
        threshold.setDate(today.getDate() - 15);
        threshold.setHours(0, 0, 0, 0);
        return expDate >= threshold;
      }
      if (reportRange === '1month') {
        const threshold = new Date();
        threshold.setDate(today.getDate() - 30);
        threshold.setHours(0, 0, 0, 0);
        return expDate >= threshold;
      }
      if (reportRange === 'custom') {
        const start = new Date(reportStartDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(reportEndDate);
        end.setHours(23, 59, 59, 999);
        return expDate >= start && expDate <= end;
      }
      return true; // 'all'
    }).sort((a, b) => b.date.localeCompare(a.date));
  };

  const reportExpenses = getReportExpenses();
  const reportTotalCost = reportExpenses.reduce((sum, exp) => sum + exp.cost, 0);

  // Excel CSV exporter
  const exportToCSV = () => {
    if (reportExpenses.length === 0) {
      alert('No data to export.');
      return;
    }

    const headers = ["Date", "Expense ID", "Item Name", "Category", "Cost (INR)"];
    const rows = reportExpenses.map(exp => [
      exp.date,
      exp.id,
      exp.name,
      exp.category,
      exp.cost
    ]);

    rows.push([]);
    rows.push(["Total", "", `Count: ${reportExpenses.length} items`, "", reportTotalCost]);

    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.map(val => {
        if (typeof val === 'string') {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val;
      }).join(","))
    ].join("\r\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `suraksha_expense_report_${reportRange}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calendar states (visible month/year)
  const [visibleYear, setVisibleYear] = useState(() => {
    const parts = selectedDate.split('-');
    return parseInt(parts[0], 10);
  });
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const parts = selectedDate.split('-');
    return parseInt(parts[1], 10) - 1; // 0-indexed
  });

  // Sync visible month when selectedDate changes from header picker
  useEffect(() => {
    const parts = selectedDate.split('-');
    if (parts.length === 3) {
      setVisibleYear(parseInt(parts[0], 10));
      setVisibleMonth(parseInt(parts[1], 10) - 1);
    }
  }, [selectedDate]);

  const handlePrevMonth = () => {
    if (visibleMonth === 0) {
      setVisibleMonth(11);
      setVisibleYear(prev => prev - 1);
    } else {
      setVisibleMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (visibleMonth === 11) {
      setVisibleMonth(0);
      setVisibleYear(prev => prev + 1);
    } else {
      setVisibleMonth(prev => prev + 1);
    }
  };

  const handleDayClick = (dayNum) => {
    const monthStr = String(visibleMonth + 1).padStart(2, '0');
    const dayStr = String(dayNum).padStart(2, '0');
    const dateStr = `${visibleYear}-${monthStr}-${dayStr}`;
    setSelectedDate(dateStr);
  };

  const isToday = (dayNum) => {
    const today = new Date();
    return today.getFullYear() === visibleYear &&
           today.getMonth() === visibleMonth &&
           today.getDate() === dayNum;
  };

  const isDateSelected = (dayNum) => {
    const monthStr = String(visibleMonth + 1).padStart(2, '0');
    const dayStr = String(dayNum).padStart(2, '0');
    const dateStr = `${visibleYear}-${monthStr}-${dayStr}`;
    return dateStr === selectedDate;
  };

  const getExpensesForDay = (dayNum) => {
    const monthStr = String(visibleMonth + 1).padStart(2, '0');
    const dayStr = String(dayNum).padStart(2, '0');
    const dateStr = `${visibleYear}-${monthStr}-${dayStr}`;
    return expenses.filter(e => e.date === dateStr);
  };

  const formatCostShort = (val) => {
    if (val >= 100000) {
      return `₹${(val / 100000).toFixed(1)}L`;
    } else if (val >= 1000) {
      return `₹${(val / 1000).toFixed(1)}k`;
    }
    return `₹${val}`;
  };

  // Calendar calculations
  // Get weekday of 1st day of month (convert Sunday=0 to Sunday=6, Monday=0 for starting calendar on Monday)
  const firstDayOfWeek = new Date(visibleYear, visibleMonth, 1).getDay();
  const firstDayIndex = (firstDayOfWeek + 6) % 7;
  const daysInMonth = new Date(visibleYear, visibleMonth + 1, 0).getDate();

  // Filter expenses by date unless "Show All" is checked
  const filteredExpenses = expenses.filter((exp) => {
    if (showAllDates) return true;
    return exp.date === selectedDate;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!itemName.trim() || !cost || isNaN(cost) || Number(cost) <= 0) {
      alert('Please enter a valid item name and positive cost.');
      return;
    }

    addExpense({
      id: Date.now().toString(),
      name: itemName.trim(),
      cost: Number(cost),
      category,
      date: selectedDate
    });

    setItemName('');
    setCost('');
  };

  const totalCost = filteredExpenses.reduce((sum, exp) => sum + exp.cost, 0);

  return (
    <div className="tab-content">
      <div className="layout-grid">
        {/* Left Column Container */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Admin Form Section */}
          {role === 'admin' ? (
            <div className="glass-card">
              <h2 className="card-title">
                <span>📝</span> Add Daily Expense
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="itemName">Item / Expense Name</label>
                  <input
                    type="text"
                    id="itemName"
                    className="form-input"
                    placeholder="e.g. Band-Aid, Syringes, Electricity bill"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="cost">Cost (₹)</label>
                    <input
                      type="number"
                      id="cost"
                      className="form-input"
                      placeholder="Cost in rupees"
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                      min="1"
                      step="any"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="category">Category</label>
                    <select
                      id="category"
                      className="form-select"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="Medical Supplies">Medical Supplies</option>
                      <option value="Hospital Equipment">Equipment</option>
                      <option value="Utilities">Utilities (Power/Water)</option>
                      <option value="Salaries">Staff Salaries</option>
                      <option value="Food & Pantry">Food & Pantry</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Miscellaneous">Miscellaneous</option>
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
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  Log Expense
                </button>
              </form>
            </div>
          ) : (
            <div className="glass-card">
              <h2 className="card-title">
                <span>🩺</span> Doctor's Review Mode
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                You are currently reviewing hospital expense records. All items logged by administrative staff are compiled automatically in the dashboard ledger. No approvals are required.
              </p>
              <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(20, 184, 166, 0.05)', border: '1px solid rgba(20, 184, 166, 0.2)', borderRadius: '8px' }}>
                <div style={{ fontSize: '11px', color: 'var(--accent-clinical)', fontWeight: '600', textTransform: 'uppercase' }}>Active Ledger Date</div>
                <div style={{ fontSize: '16px', fontWeight: '700', marginTop: '4px' }}>
                  {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>
          )}

          {/* Monthly Expense Calendar Card */}
          <div className="glass-card calendar-card" style={{ marginTop: 0 }}>
            <div className="calendar-header">
              <button type="button" className="calendar-nav-btn" onClick={handlePrevMonth} title="Previous Month">
                &larr;
              </button>
              <div className="calendar-month-title">
                {new Date(visibleYear, visibleMonth).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </div>
              <button type="button" className="calendar-nav-btn" onClick={handleNextMonth} title="Next Month">
                &rarr;
              </button>
            </div>

            <div className="calendar-grid">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(wd => (
                <div key={wd} className="calendar-weekday">{wd}</div>
              ))}

              {Array.from({ length: firstDayIndex }).map((_, idx) => (
                <div key={`empty-${idx}`} className="calendar-cell empty" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const cellExpenses = getExpensesForDay(dayNum);
                const totalCost = cellExpenses.reduce((sum, e) => sum + e.cost, 0);
                const cellIsSelected = isDateSelected(dayNum);
                const cellIsToday = isToday(dayNum);

                return (
                  <div
                    key={`day-${dayNum}`}
                    className={`calendar-cell ${cellIsSelected ? 'selected' : ''} ${cellIsToday ? 'today' : ''}`}
                    onClick={() => handleDayClick(dayNum)}
                  >
                    <span className="calendar-day-num">{dayNum}</span>
                    {totalCost > 0 && (
                      <span className="calendar-expense-badge" title={`${cellExpenses.length} expenses (₹${totalCost.toLocaleString('en-IN')})`}>
                        {formatCostShort(totalCost)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Expenses List Section */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <h2 className="card-title" style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
              <span>📋</span> Expense List {showAllDates ? '(All Dates)' : `(${selectedDate})`}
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

          {filteredExpenses.length === 0 ? (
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
              <p>No expenses logged for this period.</p>
              {role === 'admin' && <p style={{ fontSize: '12px', marginTop: '4px', color: 'var(--text-muted)' }}>Use the form on the left to add a new item.</p>}
            </div>
          ) : (
            <>
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      {showAllDates && <th>Date</th>}
                      <th>Item Name</th>
                      <th>Category</th>
                      <th style={{ textAlign: 'right' }}>Cost</th>
                      {role === 'admin' && <th style={{ textAlign: 'center' }}>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((exp) => (
                      <tr key={exp.id}>
                        {showAllDates && <td style={{ color: 'var(--text-secondary)' }}>{exp.date}</td>}
                        <td style={{ fontWeight: '500' }}>{exp.name}</td>
                        <td>
                          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                            {exp.category}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: '600', color: 'var(--danger)' }}>
                          ₹{exp.cost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        {role === 'admin' && (
                          <td style={{ textAlign: 'center' }}>
                            <button
                              onClick={() => deleteExpense(exp.id)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--danger)',
                                cursor: 'pointer',
                                padding: '4px'
                              }}
                              title="Delete Item"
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
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', padding: '12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px' }}>
                <span style={{ color: 'var(--text-secondary)', marginRight: '10px' }}>Total Cost:</span>
                <strong style={{ color: 'var(--danger)', fontSize: '16px' }}>
                  ₹{totalCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </strong>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Excel Style Expense Ledger Report Card */}
      {role === 'doctor' && (
        <div className="glass-card" style={{ marginTop: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div>
            <h2 className="card-title" style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
              <span>📊</span> Expense Ledger Report (Excel View)
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Generate, filter, and export detailed statements for financial audit and accounting.
            </p>
          </div>
          
          <button onClick={exportToCSV} className="btn-excel-export">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Export to Excel (CSV)
          </button>
        </div>

        {/* Report Filtering Controls */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '16px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-light)', marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.2)', padding: '3px', borderRadius: '20px' }}>
            {[
              { id: '1week', label: '1 Week' },
              { id: '15days', label: '15 Days' },
              { id: '1month', label: '1 Month' },
              { id: 'custom', label: 'Custom Range' },
              { id: 'all', label: 'All Time' }
            ].map((range) => (
              <button
                type="button"
                key={range.id}
                onClick={() => setReportRange(range.id)}
                style={{
                  background: reportRange === range.id ? 'var(--accent-clinical)' : 'transparent',
                  color: reportRange === range.id ? '#fff' : 'var(--text-secondary)',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '20px',
                  fontSize: '11px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {range.label}
              </button>
            ))}
          </div>

          {reportRange === 'custom' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="date"
                className="form-input"
                value={reportStartDate}
                onChange={(e) => setReportStartDate(e.target.value)}
                style={{ padding: '4px 8px', fontSize: '12px', width: '130px', margin: 0 }}
              />
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>to</span>
              <input
                type="date"
                className="form-input"
                value={reportEndDate}
                onChange={(e) => setReportEndDate(e.target.value)}
                style={{ padding: '4px 8px', fontSize: '12px', width: '130px', margin: 0 }}
              />
            </div>
          )}

          <div style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--text-muted)' }}>
            Found: <strong style={{ color: 'var(--text-primary)' }}>{reportExpenses.length}</strong> items
          </div>
        </div>

        {/* Excel style Table */}
        {reportExpenses.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px' }}>
            <p>No expenses match the selected date filters.</p>
          </div>
        ) : (
          <div className="excel-table-container">
            <table className="excel-table">
              <thead>
                <tr>
                  <th className="excel-th" style={{ width: '100px' }}>Date</th>
                  <th className="excel-th" style={{ width: '160px' }}>Expense ID</th>
                  <th className="excel-th">Item Name</th>
                  <th className="excel-th" style={{ width: '180px' }}>Category</th>
                  <th className="excel-th" style={{ textAlign: 'right', width: '150px' }}>Cost (₹)</th>
                </tr>
              </thead>
              <tbody>
                {reportExpenses.map((exp, index) => (
                  <tr key={exp.id} className={index % 2 === 1 ? 'excel-tr-stripe' : ''}>
                    <td className="excel-cell" style={{ color: 'var(--text-secondary)' }}>{exp.date}</td>
                    <td className="excel-cell" style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{exp.id}</td>
                    <td className="excel-cell" style={{ fontWeight: '500' }}>{exp.name}</td>
                    <td className="excel-cell" style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{exp.category}</td>
                    <td className="excel-cell" style={{ textAlign: 'right', fontWeight: '600', color: 'var(--danger)' }}>
                      ₹{exp.cost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
                
                {/* Total Row */}
                <tr className="excel-total-row">
                  <td className="excel-cell">TOTAL</td>
                  <td className="excel-cell" colSpan="2" style={{ fontWeight: '500', fontSize: '11px' }}>
                    Statement Count: {reportExpenses.length} items logged
                  </td>
                  <td className="excel-cell"></td>
                  <td className="excel-cell" style={{ textAlign: 'right', fontSize: '14px' }}>
                    ₹{reportTotalCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
