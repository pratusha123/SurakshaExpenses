import React, { useState } from 'react';

// Date utility functions
const getWeekRange = (dateStr) => {
  const date = new Date(dateStr);
  const day = date.getDay(); // 0 = Sunday, 1 = Monday, ...
  const diffToMonday = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diffToMonday));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  const format = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  return { start: format(monday), end: format(sunday) };
};

const getMonthRange = (dateStr) => {
  const parts = dateStr.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // 0-indexed
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0); // last day of month
  
  const format = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  return { start: format(start), end: format(end) };
};

const formatDateFriendly = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
};

const formatMonthFriendly = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long' });
};

export default function AnalyticsTab({ expenses, selectedDate }) {
  const [timeRange, setTimeRange] = useState('daily');
  const [expandedCategory, setExpandedCategory] = useState(null);

  // Get active range dates
  const weekRange = getWeekRange(selectedDate);
  const monthRange = getMonthRange(selectedDate);

  // Filter expenses based on selected range
  const filteredExpenses = expenses.filter((e) => {
    if (timeRange === 'daily') {
      return e.date === selectedDate;
    } else if (timeRange === 'weekly') {
      return e.date >= weekRange.start && e.date <= weekRange.end;
    } else {
      // monthly
      return e.date >= monthRange.start && e.date <= monthRange.end;
    }
  });

  // Calculate high-level KPIs
  const totalSpent = filteredExpenses.reduce((sum, e) => sum + e.cost, 0);
  const transactionCount = filteredExpenses.length;
  const averageCost = transactionCount > 0 ? totalSpent / transactionCount : 0;

  // Group by category
  const categorySummary = filteredExpenses.reduce((acc, e) => {
    if (!acc[e.category]) {
      acc[e.category] = { cost: 0, count: 0, items: [] };
    }
    acc[e.category].cost += e.cost;
    acc[e.category].count += 1;
    acc[e.category].items.push(e);
    return acc;
  }, {});

  // Find top spending category
  let topCategory = 'N/A';
  let maxSpent = 0;
  Object.entries(categorySummary).forEach(([cat, data]) => {
    if (data.cost > maxSpent) {
      maxSpent = data.cost;
      topCategory = cat;
    }
  });

  const getPercentage = (value, total) => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  // Define Category Theme Colors
  const getCategoryTheme = (category) => {
    switch (category) {
      case 'Medical Supplies':
        return { color: 'var(--accent-clinical)', class: 'teal' };
      case 'Hospital Equipment':
        return { color: 'var(--accent-indigo)', class: 'indigo' };
      case 'Utilities':
        return { color: '#ec4899', class: 'rose' }; // Pinkish Red
      case 'Salaries':
        return { color: 'var(--success)', class: 'green' };
      case 'Food & Pantry':
        return { color: 'var(--warning)', class: 'warning' };
      case 'Maintenance':
        return { color: '#8b5cf6', class: 'purple' };
      default:
        return { color: 'var(--text-secondary)', class: '' };
    }
  };

  // UI Header label
  const renderRangeLabel = () => {
    if (timeRange === 'daily') {
      return `📅 Daily Report: ${formatDateFriendly(selectedDate)}`;
    } else if (timeRange === 'weekly') {
      return `📅 Weekly Report: ${formatDateFriendly(weekRange.start)} to ${formatDateFriendly(weekRange.end)}`;
    } else {
      return `📅 Monthly Report: ${formatMonthFriendly(selectedDate)}`;
    }
  };

  const handleToggleCategory = (category) => {
    if (expandedCategory === category) {
      setExpandedCategory(null);
    } else {
      setExpandedCategory(category);
    }
  };

  return (
    <div className="tab-content" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      {/* Selector and Header */}
      <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '20px' }}>
            📈 Expense Summary Dashboard
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {renderRangeLabel()}
          </p>
        </div>

        {/* Segmented Controls for Range */}
        <div style={{ display: 'flex', background: 'rgba(13, 19, 38, 0.6)', border: '1px solid var(--border-light)', borderRadius: '30px', padding: '3px' }}>
          {['daily', 'weekly', 'monthly'].map((range) => (
            <button
              key={range}
              onClick={() => {
                setTimeRange(range);
                setExpandedCategory(null);
              }}
              style={{
                background: timeRange === range ? 'var(--accent-clinical)' : 'transparent',
                color: timeRange === range ? '#fff' : 'var(--text-secondary)',
                border: 'none',
                padding: '6px 16px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.3s ease'
              }}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        {/* Total Expenses */}
        <div className="stat-card rose">
          <div className="stat-label">Total Outflow</div>
          <div className="stat-value text-danger">
            ₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="stat-sub">For the selected {timeRange} period</div>
        </div>

        {/* Transaction Count */}
        <div className="stat-card indigo">
          <div className="stat-label">Transactions</div>
          <div className="stat-value" style={{ color: 'var(--accent-indigo)' }}>
            {transactionCount}
          </div>
          <div className="stat-sub">Expense records logged</div>
        </div>

        {/* Average Transaction Cost */}
        <div className="stat-card green">
          <div className="stat-label">Average Outflow</div>
          <div className="stat-value text-success">
            ₹{averageCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="stat-sub">Per transaction average</div>
        </div>

        {/* Top Expense Category */}
        <div className="stat-card" style={{ border: '1px solid var(--border-light)', background: 'var(--bg-surface)' }}>
          <div className="stat-label">Highest Expense Category</div>
          <div className="stat-value" style={{ color: 'var(--warning)', fontSize: '20px', paddingTop: '6px', paddingBottom: '6px' }}>
            {topCategory}
          </div>
          <div className="stat-sub">
            {maxSpent > 0 ? `₹${maxSpent.toLocaleString('en-IN')} total spent` : 'No expenses logged'}
          </div>
        </div>
      </div>

      {/* Distribution Breakdown and Category Accordion */}
      {filteredExpenses.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="1.5"
            style={{ marginBottom: '16px' }}
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>No Expense Data</h3>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
            There are no expenses recorded on the selected {timeRange} interval.
          </p>
        </div>
      ) : (
        <div className="layout-grid">
          {/* Distribution Graph */}
          <div className="glass-card">
            <h2 className="card-title">
              <span>📊</span> Category Spending Distribution
            </h2>
            <div style={{ marginTop: '16px' }}>
              {Object.keys(categorySummary).map((category) => {
                const cost = categorySummary[category].cost;
                const percent = getPercentage(cost, totalSpent);
                const theme = getCategoryTheme(category);

                return (
                  <div key={category} className="progress-bar-container">
                    <div className="progress-label-row">
                      <span style={{ fontWeight: '500' }}>{category}</span>
                      <span>
                        ₹{cost.toLocaleString('en-IN')} ({percent}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${theme.class}`}
                        style={{
                          width: `${percent}%`,
                          backgroundColor: theme.class ? undefined : theme.color
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grouped Transaction List Accordion */}
          <div className="glass-card">
            <h2 className="card-title">
              <span>📋</span> Transaction breakdown by Category
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Click on a category to expand and view the list of logged expenses.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {Object.keys(categorySummary).map((category) => {
                const summary = categorySummary[category];
                const theme = getCategoryTheme(category);
                const isExpanded = expandedCategory === category;

                return (
                  <div
                    key={category}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      background: 'rgba(255, 255, 255, 0.01)'
                    }}
                  >
                    {/* Accordion Header */}
                    <button
                      onClick={() => handleToggleCategory(category)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        background: isExpanded ? 'rgba(255, 255, 255, 0.03)' : 'transparent',
                        border: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: theme.color
                          }}
                        />
                        <strong style={{ fontSize: '14px' }}>{category}</strong>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '10px' }}>
                          {summary.count} items
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--danger)' }}>
                          ₹{summary.cost.toLocaleString('en-IN')}
                        </span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="var(--text-secondary)"
                          strokeWidth="2.5"
                          style={{
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s ease'
                          }}
                        >
                          <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                      </div>
                    </button>

                    {/* Accordion Content */}
                    {isExpanded && (
                      <div
                        style={{
                          padding: '12px 16px',
                          borderTop: '1px solid var(--border-light)',
                          background: 'rgba(0, 0, 0, 0.1)',
                          animation: 'fadeIn 0.2s ease-out'
                        }}
                      >
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)' }}>
                              <th style={{ textAlign: 'left', padding: '6px 0', fontWeight: '500' }}>Date</th>
                              <th style={{ textAlign: 'left', padding: '6px 0', fontWeight: '500' }}>Item Name</th>
                              <th style={{ textAlign: 'right', padding: '6px 0', fontWeight: '500' }}>Cost</th>
                            </tr>
                          </thead>
                          <tbody>
                            {summary.items.map((item) => (
                              <tr key={item.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
                                <td style={{ padding: '8px 0', color: 'var(--text-secondary)' }}>{item.date}</td>
                                <td style={{ padding: '8px 0', fontWeight: '500' }}>{item.name}</td>
                                <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: '600', color: 'var(--danger)' }}>
                                  ₹{item.cost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
