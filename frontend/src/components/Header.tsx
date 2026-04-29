import React from 'react';
import { Bell, Search, Shield, Eye, EyeOff } from 'lucide-react';

interface HeaderProps {
  maskPII: boolean;
  setMaskPII: (mask: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ maskPII, setMaskPII }) => {
  return (
    <header style={{
      height: 'var(--header-height)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      backgroundColor: 'rgba(2, 6, 23, 0.8)',
      backdropFilter: 'blur(8px)',
      borderBottom: '1px solid var(--glass-border)',
      position: 'sticky',
      top: 0,
      zIndex: 90
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          backgroundColor: 'var(--bg-secondary)',
          padding: '8px 16px',
          borderRadius: '12px',
          border: '1px solid var(--glass-border)',
          width: '400px'
        }}>
          <Search size={18} color="var(--text-muted)" />
          <input 
            type="text" 
            placeholder="Search transactions, customers or merchant..." 
            style={{
              background: 'none',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              width: '100%',
              fontSize: '0.9rem'
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <button 
          onClick={() => setMaskPII(!maskPII)}
          className="btn glass-card"
          style={{
            padding: '8px 16px',
            fontSize: '0.85rem',
            color: maskPII ? 'var(--success)' : 'var(--danger)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          {maskPII ? <Eye size={18} /> : <EyeOff size={18} />}
          {maskPII ? 'PII MASKED' : 'PII EXPOSED'}
        </button>

        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          backgroundColor: 'var(--bg-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid var(--glass-border)',
          cursor: 'pointer',
          position: 'relative'
        }}>
          <Bell size={20} />
          <div style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            width: '8px',
            height: '8px',
            backgroundColor: 'var(--danger)',
            borderRadius: '50%',
            border: '2px solid var(--bg-secondary)'
          }} />
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          paddingLeft: '20px',
          borderLeft: '1px solid var(--glass-border)'
        }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Security Officer</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Level 4 Access</div>
          </div>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), #a855f7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '1rem'
          }}>
            JD
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
