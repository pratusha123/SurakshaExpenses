import React, { useState, useEffect } from 'react';
import RoleSelector from './components/RoleSelector';
import ExpensesTab from './components/ExpensesTab';
import BillingTab from './components/BillingTab';
import DashboardTab from './components/DashboardTab';
import AttendanceTab from './components/AttendanceTab';
import AnalyticsTab from './components/AnalyticsTab';

const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Initial Mock Data
const initialMockExpenses = [
  { id: 'mock-exp-1', name: 'Band-Aid Strips (Box of 100)', cost: 350, category: 'Medical Supplies', date: getTodayString() },
  { id: 'mock-exp-2', name: 'Sterilized Syringes (Pack of 50)', cost: 1200, category: 'Medical Supplies', date: getTodayString() },
  { id: 'mock-exp-3', name: 'Hospital Electricity Bill (June)', cost: 15400, category: 'Utilities', date: getTodayString() },
  { id: 'mock-exp-4', name: 'Emergency Ward AC Maintenance', cost: 4500, category: 'Maintenance', date: getTodayString() }
];

const initialMockBills = [
  { id: 'mock-bill-1', patientName: 'Karan Malhotra (ICU-102)', amount: 25000, paymentMode: 'gpay', date: getTodayString() },
  { id: 'mock-bill-2', patientName: 'Amina Khatun (General Ward-04)', amount: 8500, paymentMode: 'phonepe', date: getTodayString() },
  { id: 'mock-bill-3', patientName: 'Siddharth Sen (Spl Room-205)', amount: 14200, paymentMode: 'cash', date: getTodayString() },
  { id: 'mock-bill-4', patientName: 'Vikas Hegde (Daycare-02)', amount: 5400, paymentMode: 'card', date: getTodayString() }
];

const initialMockStaff = [
  { id: 'st-1', name: 'Dr. Rajesh Kumar', role: 'Doctor / Specialist', dailyRate: 5000 },
  { id: 'st-2', name: 'Dr. Sneha Sharma', role: 'Doctor / Specialist', dailyRate: 5000 },
  { id: 'st-3', name: 'Nurse Grace D\'Souza', role: 'General Ward Nurse', dailyRate: 1500 },
  { id: 'st-4', name: 'Nurse Priya Nair', role: 'ICU Nurse', dailyRate: 1500 },
  { id: 'st-5', name: 'Anil Verma', role: 'Lab Technician', dailyRate: 1200 },
  { id: 'st-6', name: 'Raju Patel', role: 'Ward Boy / Attendant', dailyRate: 800 },
  { id: 'st-7', name: 'Satish Yadav', role: 'Security Staff', dailyRate: 800 }
];

const initialMockAttendance = [
  { date: getTodayString(), staffId: 'st-1', status: 'present' },
  { date: getTodayString(), staffId: 'st-2', status: 'present' },
  { date: getTodayString(), staffId: 'st-3', status: 'present' },
  { date: getTodayString(), staffId: 'st-4', status: 'absent' },
  { date: getTodayString(), staffId: 'st-5', status: 'present' },
  { date: getTodayString(), staffId: 'st-6', status: 'present' },
  { date: getTodayString(), staffId: 'st-7', status: 'present' }
];

export default function App() {
  // Global States
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [role, setRole] = useState('admin'); // admin, doctor, hr
  const [activeTab, setActiveTab] = useState('expenses'); // expenses, billing, dashboard, attendance
  
  // Doctor authentication state (persists on tab refreshes via sessionStorage)
  const [isDoctorAuthenticated, setIsDoctorAuthenticated] = useState(() => {
    return sessionStorage.getItem('is_doctor_logged_in') === 'true';
  });
  
  // Data States (loaded from localStorage or initialized with mock data)
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('suraksha_expenses');
    return saved ? JSON.parse(saved) : initialMockExpenses;
  });

  const [bills, setBills] = useState(() => {
    const saved = localStorage.getItem('suraksha_bills');
    return saved ? JSON.parse(saved) : initialMockBills;
  });

  const [staff, setStaff] = useState(() => {
    const saved = localStorage.getItem('suraksha_staff');
    return saved ? JSON.parse(saved) : initialMockStaff;
  });

  const [attendance, setAttendance] = useState(() => {
    const saved = localStorage.getItem('suraksha_attendance');
    return saved ? JSON.parse(saved) : initialMockAttendance;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('suraksha_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const [toasts, setToasts] = useState([]);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('suraksha_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('suraksha_bills', JSON.stringify(bills));
  }, [bills]);

  useEffect(() => {
    localStorage.setItem('suraksha_staff', JSON.stringify(staff));
  }, [staff]);

  useEffect(() => {
    localStorage.setItem('suraksha_attendance', JSON.stringify(attendance));
  }, [attendance]);

  useEffect(() => {
    localStorage.setItem('suraksha_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Adjust active tab on role switcher change
  const handleRoleChange = (newRole) => {
    setRole(newRole);
    // If switching away from doctor, log out immediately for safety
    if (newRole !== 'doctor') {
      setIsDoctorAuthenticated(false);
      sessionStorage.removeItem('is_doctor_logged_in');
    }
    if (newRole === 'admin') {
      setActiveTab('expenses');
    } else if (newRole === 'doctor') {
      setActiveTab('dashboard');
    } else if (newRole === 'hr') {
      setActiveTab('attendance');
    }
  };

  // Helper to trigger floating toast alerts
  const showToast = (title, desc, type = 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, title, desc, type }]);
    
    // Auto-remove toast after 4.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  // Expense Handlers
  const addExpense = (newExp) => {
    setExpenses((prev) => [newExp, ...prev]);
    showToast('Expense Logged', `Logged: ${newExp.name} for ₹${newExp.cost}`, 'expense');
  };

  const deleteExpense = (id) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    showToast('Expense Deleted', 'Expense record was removed.', 'info');
  };

  // Billing Handlers
  const addBill = (newBill) => {
    setBills((prev) => [newBill, ...prev]);
    
    // Add real-time notification for the doctor
    const timeString = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const newNotif = {
      id: Date.now().toString(),
      patientName: newBill.patientName,
      amount: newBill.amount,
      paymentMode: newBill.paymentMode,
      time: timeString
    };
    
    setNotifications((prev) => [newNotif, ...prev]);
    
    // Trigger live visual toast alert
    showToast(
      '💰 Payment Received (Doctor Notified)',
      `${newBill.patientName} paid ₹${newBill.amount.toLocaleString('en-IN')} via ${newBill.paymentMode.toUpperCase()}`,
      'payment'
    );
  };

  const deleteBill = (id) => {
    setBills((prev) => prev.filter((b) => b.id !== id));
    showToast('Bill Deleted', 'Billing record was removed.', 'info');
  };

  // Attendance Handlers
  const toggleAttendance = (staffId, date, status) => {
    setAttendance((prev) => {
      const rest = prev.filter((a) => !(a.staffId === staffId && a.date === date));
      return [...rest, { staffId, date, status }];
    });
  };

  const addStaffMember = (newStaff) => {
    setStaff((prev) => [...prev, newStaff]);
    showToast('Staff Registered', `${newStaff.name} added as ${newStaff.role}`, 'info');
  };

  const clearNotifications = () => {
    setNotifications([]);
    showToast('Cleared', 'Notification inbox cleared.', 'info');
  };

  // Filter which tabs are displayed for the active role
  const getTabsForRole = () => {
    if (role === 'admin') {
      return [
        { id: 'expenses', label: 'Expenses Log', icon: '📝' },
        { id: 'billing', label: 'Inpatient Bills', icon: '💳' },
        { id: 'analytics', label: 'Expense Summary', icon: '📈' }
      ];
    } else if (role === 'doctor') {
      return [
        { id: 'dashboard', label: 'P&L Dashboard', icon: '📊' },
        { id: 'analytics', label: 'Expense Summary', icon: '📈' },
        { id: 'expenses', label: 'Expenses Review', icon: '🩺' },
        { id: 'billing', label: 'Inpatient Bills', icon: '📋' }
      ];
    } else {
      return [
        { id: 'attendance', label: 'Attendance Log', icon: '👥' }
      ];
    }
  };

  return (
    <div className="app-container">
      {/* Toast Alert Popups */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            <div className="toast-content">
              <div className="toast-title">{t.title}</div>
              <div className="toast-desc">{t.desc}</div>
            </div>
            <button className="toast-close" onClick={() => setToasts((p) => p.filter((item) => item.id !== t.id))}>
              &times;
            </button>
          </div>
        ))}
      </div>

      {/* Header and Switcher */}
      <RoleSelector
        currentRole={role}
        setCurrentRole={handleRoleChange}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        notifications={notifications}
        clearNotifications={clearNotifications}
        isDoctorAuthenticated={isDoctorAuthenticated}
        setIsDoctorAuthenticated={setIsDoctorAuthenticated}
      />

      {/* Tab Navigation Menu */}
      <nav className="tab-navigation">
        {getTabsForRole().map((t) => (
          <button
            key={t.id}
            className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            <span style={{ fontSize: '18px' }}>{t.icon}</span>
            <span style={{ marginLeft: '4px' }}>{t.label}</span>
          </button>
        ))}
      </nav>

      {/* Tab Content Panels */}
      <main style={{ marginTop: '10px' }}>
        {activeTab === 'expenses' && (
          <ExpensesTab
            role={role}
            expenses={expenses}
            addExpense={addExpense}
            deleteExpense={deleteExpense}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
          />
        )}

        {activeTab === 'billing' && (
          <BillingTab
            role={role}
            bills={bills}
            addBill={addBill}
            deleteBill={deleteBill}
            selectedDate={selectedDate}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardTab
            bills={bills}
            expenses={expenses}
            selectedDate={selectedDate}
            staff={staff}
            setStaff={setStaff}
            attendance={attendance}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab
            expenses={expenses}
            selectedDate={selectedDate}
          />
        )}

        {activeTab === 'attendance' && (
          <AttendanceTab
            staff={staff}
            attendance={attendance}
            toggleAttendance={toggleAttendance}
            addStaffMember={addStaffMember}
            selectedDate={selectedDate}
          />
        )}
      </main>
    </div>
  );
}
