import React, { useState, useEffect } from 'react';

export default function AttendanceTab({
  staff,
  attendance,
  toggleAttendance,
  addStaffMember,
  selectedDate
}) {
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Nurse');
  const [newStaffDailyRate, setNewStaffDailyRate] = useState('1500');

  const getDefaultRate = (role) => {
    if (role.includes('Doctor')) return 5000;
    if (role.includes('Nurse')) return 1500;
    if (role.includes('Tech')) return 1200;
    if (role.includes('Pharmacist')) return 1200;
    if (role.includes('Receptionist')) return 1000;
    if (role.includes('Attendant') || role.includes('Boy')) return 800;
    if (role.includes('Security')) return 800;
    return 1000;
  };

  // Sync daily rate when selected designation changes
  useEffect(() => {
    setNewStaffDailyRate(String(getDefaultRate(newStaffRole)));
  }, [newStaffRole]);

  // Analytics and History States
  const [activeHistoryTab, setActiveHistoryTab] = useState('summaries');
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [expandedDate, setExpandedDate] = useState(null);

  // Sync selectedStaffId if staff list changes
  useEffect(() => {
    if (staff.length > 0 && !selectedStaffId) {
      setSelectedStaffId(staff[0].id);
    }
  }, [staff, selectedStaffId]);

  const calculateStaffMetrics = (staffId) => {
    const records = attendance.filter(a => a.staffId === staffId);
    const present = records.filter(a => a.status === 'present').length;
    const overtime = records.filter(a => a.status === 'overtime').length;
    const halfday = records.filter(a => a.status === 'halfday').length;
    const paidLeave = records.filter(a => a.status === 'paid_leave').length;
    const absent = records.filter(a => a.status === 'absent').length;

    // Presence credit counts present/overtime/paid_leave as 1.0, halfday as 0.5
    const presenceCredit = present + overtime + paidLeave + (halfday * 0.5);
    const total = present + overtime + halfday + paidLeave + absent;
    const rate = total > 0 ? Math.round((presenceCredit / total) * 100) : 0;

    return { present, overtime, halfday, paidLeave, absent, total, rate };
  };

  // Get unique sorted dates having attendance logs (descending order)
  const uniqueDates = Array.from(new Set(attendance.map((a) => a.date))).sort().reverse();

  // Filter attendance for the selected date
  const dailyAttendance = attendance.filter((a) => a.date === selectedDate);

  // Helper to get status of a staff member for the selected date
  const getAttendanceStatus = (staffId) => {
    const record = dailyAttendance.find((a) => a.staffId === staffId);
    return record ? record.status : 'unmarked'; // default to unmarked or present
  };

  const handleAddStaffSubmit = (e) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffDailyRate || isNaN(newStaffDailyRate) || Number(newStaffDailyRate) <= 0) {
      alert('Please enter a valid staff name and positive daily wage rate.');
      return;
    }

    addStaffMember({
      id: Date.now().toString(),
      name: newStaffName.trim(),
      role: newStaffRole,
      dailyRate: Number(newStaffDailyRate)
    });

    setNewStaffName('');
    setNewStaffDailyRate(String(getDefaultRate(newStaffRole)));
  };

  // Summaries
  const markedStaff = staff.map(s => ({
    ...s,
    status: getAttendanceStatus(s.id)
  }));

  const totalStaff = staff.length;
  const presentCount = markedStaff.filter(s => s.status === 'present').length;
  const halfdayCount = markedStaff.filter(s => s.status === 'halfday').length;
  const overtimeCount = markedStaff.filter(s => s.status === 'overtime').length;
  const paidleaveCount = markedStaff.filter(s => s.status === 'paid_leave').length;
  const absentCount = markedStaff.filter(s => s.status === 'absent').length;
  const unmarkedCount = markedStaff.filter(s => s.status === 'unmarked').length;

  // Present rate counts overtime and paid leave as fully present, halfday as 0.5 present
  const presenceCredit = presentCount + overtimeCount + paidleaveCount + (halfdayCount * 0.5);
  const presentPercentage = totalStaff > 0 ? Math.round((presenceCredit / totalStaff) * 100) : 0;
  const absentPercentage = totalStaff > 0 ? Math.round((absentCount / totalStaff) * 100) : 0;

  return (
    <div className="tab-content" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      {/* Roster Metrics */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
        <div className="stat-card indigo">
          <div className="stat-label">Total Roster</div>
          <div className="stat-value">{totalStaff}</div>
          <div className="stat-sub">Registered staff members</div>
        </div>

        <div className="stat-card green">
          <div className="stat-label">Present Today</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {presentCount} <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>({presentPercentage}%)</span>
          </div>
          <div className="stat-sub">Active staff members logged</div>
        </div>

        <div className="stat-card blue">
          <div className="stat-label">Overtime Today</div>
          <div className="stat-value" style={{ color: 'var(--accent-teal)' }}>
            {overtimeCount}
          </div>
          <div className="stat-sub">Extra hours logged</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-label">Half Day Today</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            {halfdayCount}
          </div>
          <div className="stat-sub">Half shift logged</div>
        </div>

        <div className="stat-card blue" style={{ borderColor: 'rgba(6, 182, 212, 0.3)', background: 'rgba(6, 182, 212, 0.05)' }}>
          <div className="stat-label" style={{ color: '#67e8f9' }}>Paid Leave Today</div>
          <div className="stat-value" style={{ color: '#06b6d4' }}>
            {paidleaveCount}
          </div>
          <div className="stat-sub">Approved paid leaves</div>
        </div>

        <div className="stat-card rose">
          <div className="stat-label">Absent Today</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>
            {absentCount} <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>({absentPercentage}%)</span>
          </div>
          <div className="stat-sub">Off-duty or leave logged</div>
        </div>

        {unmarkedCount > 0 && (
          <div className="stat-card blue" style={{ borderStyle: 'dashed' }}>
            <div className="stat-label">Unmarked Status</div>
            <div className="stat-value" style={{ color: 'var(--text-secondary)' }}>
              {unmarkedCount}
            </div>
            <div className="stat-sub">Pending attendance logs</div>
          </div>
        )}
      </div>

      <div className="layout-grid">
        {/* Attendance List */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 className="card-title" style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
              <span>👥</span> Staff Attendance Roster
            </h2>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Logging for: <strong style={{ color: 'var(--accent-clinical)' }}>{selectedDate}</strong>
            </div>
          </div>

          {staff.length === 0 ? (
            <div className="empty-state">
              <svg className="empty-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <p>No staff members registered in the system yet.</p>
            </div>
          ) : (
            <div className="attendance-list">
              {staff.map((member) => {
                const status = getAttendanceStatus(member.id);
                return (
                  <div key={member.id} className="attendance-row">
                    <div className="staff-info">
                      <span className="staff-name">{member.name}</span>
                      <span className="staff-role">{member.role}</span>
                    </div>

                    <div className="attendance-toggle-group">
                      <button
                        type="button"
                        className={`attendance-toggle-btn present ${status === 'present' ? 'active' : ''}`}
                        onClick={() => toggleAttendance(member.id, selectedDate, 'present')}
                        style={{ fontSize: '11px', padding: '6px 4px' }}
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        className={`attendance-toggle-btn halfday ${status === 'halfday' ? 'active' : ''}`}
                        onClick={() => toggleAttendance(member.id, selectedDate, 'halfday')}
                        style={{ fontSize: '11px', padding: '6px 4px' }}
                      >
                        Half Day
                      </button>
                      <button
                        type="button"
                        className={`attendance-toggle-btn overtime ${status === 'overtime' ? 'active' : ''}`}
                        onClick={() => toggleAttendance(member.id, selectedDate, 'overtime')}
                        style={{ fontSize: '11px', padding: '6px 4px' }}
                      >
                        Overtime
                      </button>
                      <button
                        type="button"
                        className={`attendance-toggle-btn paid_leave ${status === 'paid_leave' ? 'active' : ''}`}
                        onClick={() => toggleAttendance(member.id, selectedDate, 'paid_leave')}
                        style={{ fontSize: '11px', padding: '6px 4px' }}
                      >
                        Paid Leave
                      </button>
                      <button
                        type="button"
                        className={`attendance-toggle-btn absent ${status === 'absent' ? 'active' : ''}`}
                        onClick={() => toggleAttendance(member.id, selectedDate, 'absent')}
                        style={{ fontSize: '11px', padding: '6px 4px' }}
                      >
                        Absent
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Staff Registration Card */}
        <div className="glass-card">
          <h2 className="card-title">
            <span>➕</span> Register New Staff Member
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
            Register new hospital staff members to add them to the daily attendance roster. Designations are grouped by departments.
          </p>
          <form onSubmit={handleAddStaffSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="staffName">Full Name</label>
              <input
                type="text"
                id="staffName"
                className="form-input"
                placeholder="e.g. Sister Grace D'souza"
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="staffRole">Designation / Role</label>
              <select
                id="staffRole"
                className="form-select"
                value={newStaffRole}
                onChange={(e) => setNewStaffRole(e.target.value)}
              >
                <option value="Nurse">Nurse (General Ward)</option>
                <option value="Doctor / Specialist">Doctor / Specialist</option>
                <option value="Lab Technician">Lab Technician</option>
                <option value="Pharmacist">Pharmacist</option>
                <option value="Receptionist">Receptionist / Front Desk</option>
                <option value="Ward Boy / Attendant">Ward Boy / Attendant</option>
                <option value="Security Staff">Security Staff</option>
                <option value="Administrative Clerk">Administrative Clerk</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="staffDailyRate">Daily Wage Rate (₹)</label>
              <input
                type="number"
                id="staffDailyRate"
                className="form-input"
                placeholder="Daily wage in rupees"
                value={newStaffDailyRate}
                onChange={(e) => setNewStaffDailyRate(e.target.value)}
                min="1"
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <line x1="19" y1="8" x2="19" y2="14"></line>
                <line x1="16" y1="11" x2="22" y2="11"></line>
              </svg>
              Register & Add to Roster
            </button>
          </form>
        </div>
      </div>

      {/* Past Attendance History Section */}
      <div className="glass-card attendance-history-card">
        <h2 className="card-title">
          <span>📅</span> Past Attendance Ledger & Analytics
        </h2>
        
        {/* Sub tabs navigation */}
        <div className="history-tabs-container">
          <button
            type="button"
            className={`history-tab-btn ${activeHistoryTab === 'summaries' ? 'active' : ''}`}
            onClick={() => setActiveHistoryTab('summaries')}
          >
            📊 Staff Summaries
          </button>
          <button
            type="button"
            className={`history-tab-btn ${activeHistoryTab === 'dailyLogs' ? 'active' : ''}`}
            onClick={() => setActiveHistoryTab('dailyLogs')}
          >
            📋 Daily Logs
          </button>
          <button
            type="button"
            className={`history-tab-btn ${activeHistoryTab === 'individual' ? 'active' : ''}`}
            onClick={() => setActiveHistoryTab('individual')}
          >
            👤 Individual Staff History
          </button>
        </div>

        {/* Tab 1: Staff Summaries */}
        {activeHistoryTab === 'summaries' && (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Role / Designation</th>
                  <th style={{ textAlign: 'center' }}>Present</th>
                  <th style={{ textAlign: 'center' }}>Half Day</th>
                  <th style={{ textAlign: 'center' }}>Overtime</th>
                  <th style={{ textAlign: 'center' }}>Paid Leave</th>
                  <th style={{ textAlign: 'center' }}>Absent</th>
                  <th style={{ width: '220px' }}>Attendance Rate</th>
                </tr>
              </thead>
              <tbody>
                {staff.map(member => {
                  const metrics = calculateStaffMetrics(member.id);
                  return (
                    <tr key={member.id}>
                      <td style={{ fontWeight: '600' }}>{member.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{member.role}</td>
                      <td style={{ textAlign: 'center', color: 'var(--success)', fontWeight: '600' }}>
                        {metrics.present}
                      </td>
                      <td style={{ textAlign: 'center', color: 'var(--warning)', fontWeight: '600' }}>
                        {metrics.halfday}
                      </td>
                      <td style={{ textAlign: 'center', color: 'var(--accent-indigo)', fontWeight: '600' }}>
                        {metrics.overtime}
                      </td>
                      <td style={{ textAlign: 'center', color: '#06b6d4', fontWeight: '600' }}>
                        {metrics.paidLeave}
                      </td>
                      <td style={{ textAlign: 'center', color: 'var(--danger)', fontWeight: '600' }}>
                        {metrics.absent}
                      </td>
                      <td>
                        <div className="progress-bar-wrapper">
                          <div className="progress-track" style={{ flex: 1 }}>
                            <div
                              className="progress-fill green"
                              style={{ width: `${metrics.rate}%` }}
                            />
                          </div>
                          <span className="progress-bar-text" style={{ color: metrics.rate > 75 ? 'var(--success)' : metrics.rate > 50 ? 'var(--warning)' : 'var(--danger)' }}>
                            {metrics.rate}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Daily Logs */}
        {activeHistoryTab === 'dailyLogs' && (
          <div className="daily-logs-container">
            {uniqueDates.length === 0 ? (
              <div className="empty-state" style={{ padding: '20px' }}>
                <p>No historical attendance records found.</p>
              </div>
            ) : (
              uniqueDates.map(date => {
                const dailyRecords = attendance.filter(a => a.date === date);
                const present = dailyRecords.filter(a => a.status === 'present').length;
                const halfday = dailyRecords.filter(a => a.status === 'halfday').length;
                const overtime = dailyRecords.filter(a => a.status === 'overtime').length;
                const paidLeave = dailyRecords.filter(a => a.status === 'paid_leave').length;
                const absent = dailyRecords.filter(a => a.status === 'absent').length;
                const isExpanded = expandedDate === date;

                return (
                  <div key={date} className="daily-log-row">
                    <button
                      type="button"
                      className="daily-log-header-btn"
                      onClick={() => setExpandedDate(isExpanded ? null : date)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontWeight: '600', color: 'var(--accent-clinical)' }}>
                          {new Date(date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>({date})</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <span style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>
                          <span style={{ color: 'var(--success)' }}>P: {present}</span>
                          <span style={{ margin: '0 3px', color: 'var(--text-muted)' }}>|</span>
                          <span style={{ color: 'var(--warning)' }}>HD: {halfday}</span>
                          <span style={{ margin: '0 3px', color: 'var(--text-muted)' }}>|</span>
                          <span style={{ color: 'var(--accent-indigo)' }}>OT: {overtime}</span>
                          <span style={{ margin: '0 3px', color: 'var(--text-muted)' }}>|</span>
                          <span style={{ color: '#06b6d4' }}>PL: {paidLeave}</span>
                          <span style={{ margin: '0 3px', color: 'var(--text-muted)' }}>|</span>
                          <span style={{ color: 'var(--danger)' }}>A: {absent}</span>
                        </span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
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

                    {isExpanded && (
                      <div className="daily-log-details">
                        {staff.map(member => {
                          const record = dailyRecords.find(r => r.staffId === member.id);
                          const status = record ? record.status : 'unmarked';
                          return (
                            <div key={member.id} className={`attendance-badge ${status}`}>
                              <span style={{ fontWeight: '500' }}>{member.name}</span>
                              <span style={{ fontSize: '10px', textTransform: 'uppercase', padding: '2px 4px', borderRadius: '4px', background: 'rgba(0,0,0,0.2)', fontWeight: '600' }}>
                                {status === 'paid_leave' ? 'paid leave' : status}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 3: Individual Staff History */}
        {activeHistoryTab === 'individual' && (
          <div>
            <div className="form-group" style={{ maxWidth: '320px', marginBottom: '20px' }}>
              <label className="form-label" htmlFor="staffSelect">Select Staff Member</label>
              <select
                id="staffSelect"
                className="form-select"
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
              >
                <option value="" disabled>-- Select Staff Member --</option>
                {staff.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                ))}
              </select>
            </div>

            {selectedStaffId && (
              <div className="individual-history-list">
                {attendance.filter(a => a.staffId === selectedStaffId).length === 0 ? (
                  <div className="empty-state" style={{ padding: '20px' }}>
                    <p>No logged attendance found for this staff member.</p>
                  </div>
                ) : (
                  attendance
                    .filter(a => a.staffId === selectedStaffId)
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map(record => {
                      // Custom status styling
                      const getStatusStyle = (status) => {
                        switch (status) {
                          case 'present': return { bg: 'var(--success-glow)', text: '#a7f3d0', border: '1px solid rgba(16, 185, 129, 0.3)' };
                          case 'halfday': return { bg: 'var(--warning-glow)', text: '#fde047', border: '1px solid rgba(245, 158, 11, 0.3)' };
                          case 'overtime': return { bg: 'var(--accent-indigo-glow)', text: '#c7d2fe', border: '1px solid rgba(99, 102, 241, 0.3)' };
                          case 'paid_leave': return { bg: 'rgba(6, 182, 212, 0.1)', text: '#67e8f9', border: '1px solid rgba(6, 182, 212, 0.3)' };
                          case 'absent': return { bg: 'var(--danger-glow)', text: '#fecdd3', border: '1px solid rgba(244, 63, 94, 0.3)' };
                          default: return {};
                        }
                      };
                      const statusStyle = getStatusStyle(record.status);

                      return (
                        <div key={record.date} className="individual-history-item">
                          <span style={{ fontWeight: '600' }}>
                            {new Date(record.date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </span>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: '700',
                            padding: '4px 10px',
                            borderRadius: '12px',
                            backgroundColor: statusStyle.bg,
                            color: statusStyle.text,
                            border: statusStyle.border,
                            minWidth: '85px',
                            textAlign: 'center',
                            textTransform: 'uppercase'
                          }}>
                            {record.status}
                          </span>
                        </div>
                      );
                    })
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
