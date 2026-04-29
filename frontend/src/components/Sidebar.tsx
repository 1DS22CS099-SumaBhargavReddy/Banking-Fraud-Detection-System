import React from 'react';
import {
  LayoutDashboard,
  ShieldAlert,
  Users,
  Activity,
  BarChart3,
  Settings,
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'transactions', icon: Activity, label: 'Transactions' },
    { id: 'alerts', icon: ShieldAlert, label: 'Fraud Alerts' },
    { id: 'customers', icon: Users, label: 'Risk Profiles' },
    { id: 'analytics', icon: BarChart3, label: 'BI Analytics' },
  ];

  return (
    <div className="sidebar" style={{
      width: 'var(--sidebar-width)',
      height: '100vh',
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--glass-border)',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 100
    }}>
      <div
        className="logo"
        onClick={() => setActiveTab('dashboard')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '40px',
          color: 'var(--primary)',
          cursor: 'pointer'
        }}
      >
        <ShieldCheck size={32} strokeWidth={2.5} />
        <span style={{
          fontSize: '1.25rem',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)'
        }}>
          Banking Fraud Detection System<br />
          <span style={{ fontSize: '0.7rem', color: 'var(--primary)', opacity: 0.8 }}>A real-time fraud detection system</span>
        </span>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: activeTab === item.id ? 'var(--bg-accent)' : 'transparent',
              color: activeTab === item.id ? 'var(--primary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              textAlign: 'left',
              fontWeight: activeTab === item.id ? 600 : 400
            }}
            className={activeTab === item.id ? 'active-nav-item' : ''}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
            {activeTab === item.id && (
              <div style={{
                width: '4px',
                height: '20px',
                backgroundColor: 'var(--primary)',
                borderRadius: '4px',
                marginLeft: 'auto'
              }} />
            )}
          </button>
        ))}
      </nav>

      <div className="settings" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '20px' }}>
        <button
          onClick={() => alert('Settings module coming soon!')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderRadius: '12px',
            border: 'none',
            backgroundColor: 'transparent',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            width: '100%',
            textAlign: 'left'
          }}
        >
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
