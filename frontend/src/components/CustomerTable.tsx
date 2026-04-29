import React from 'react';
import { User, AlertTriangle, ShieldCheck } from 'lucide-react';

interface Customer {
  cc_num: string;
  first_name: string;
  last_name: string;
  gender: string;
  job: string;
  city: string;
  state: string;
  risk_score: number;
  risk_level: string;
}

interface CustomerTableProps {
  customers: Customer[];
  onPageChange?: (page: number) => void;
  currentPage?: number;
  pageSize?: number;
}

const CustomerTable: React.FC<CustomerTableProps> = ({ 
  customers, 
  onPageChange,
  currentPage = 1,
  pageSize = 20
}) => {
  return (
    <div className="glass-card" style={{ padding: '24px', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.1rem' }}>Customer Risk Profiles</h3>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <th style={{ padding: '12px 16px' }}>CUSTOMER</th>
              <th style={{ padding: '12px 16px' }}>JOB TITLE</th>
              <th style={{ padding: '12px 16px' }}>LOCATION</th>
              <th style={{ padding: '12px 16px' }}>RISK SCORE</th>
              <th style={{ padding: '12px 16px' }}>RISK LEVEL</th>
            </tr>
          </thead>
          <tbody>
            {customers.length > 0 ? customers.map((c) => (
              <tr key={c.cc_num} style={{ borderBottom: '1px solid var(--glass-border)', fontSize: '0.9rem' }}>
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ 
                      width: '32px', 
                      height: '32px', 
                      borderRadius: '50%', 
                      backgroundColor: 'var(--bg-accent)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}>
                      <User size={16} color="var(--primary)" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{c.first_name} {c.last_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.cc_num}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '16px' }}>{c.job}</td>
                <td style={{ padding: '16px' }}>{c.city}, {c.state}</td>
                <td style={{ padding: '16px' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ 
                        flex: 1, 
                        height: '6px', 
                        backgroundColor: 'var(--bg-accent)', 
                        borderRadius: '3px',
                        maxWidth: '100px',
                        overflow: 'hidden'
                      }}>
                        <div style={{ 
                          width: `${c.risk_score * 100}%`, 
                          height: '100%', 
                          backgroundColor: c.risk_score > 0.7 ? 'var(--danger)' : c.risk_score > 0.4 ? 'var(--warning)' : 'var(--success)'
                        }} />
                      </div>
                      <span style={{ fontSize: '0.8rem' }}>{(c.risk_score * 100).toFixed(0)}</span>
                   </div>
                </td>
                <td style={{ padding: '16px' }}>
                  {c.risk_level === 'High' || c.risk_score > 0.7 ? (
                    <span className="tag tag-fraud" style={{ display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                      <AlertTriangle size={12} /> HIGH RISK
                    </span>
                  ) : (
                    <span className="tag tag-safe" style={{ display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                      <ShieldCheck size={12} /> LOW RISK
                    </span>
                  )}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {onPageChange && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: '16px', 
          marginTop: '24px',
          paddingTop: '16px',
          borderTop: '1px solid var(--glass-border)'
        }}>
          <button 
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="btn"
            style={{ opacity: currentPage === 1 ? 0.5 : 1 }}
          >
            Previous
          </button>
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Page {currentPage}</span>
          <button 
            onClick={() => onPageChange(currentPage + 1)}
            className="btn"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default CustomerTable;
