import React from 'react';
import { Shield, ShieldAlert, MoreVertical } from 'lucide-react';

interface Transaction {
  trans_num: string;
  cc_num: string;
  merchant: string;
  category: string;
  amt: number;
  trans_date_trans_time: string;
  is_fraud: number;
}

interface TransactionTableProps {
  transactions: Transaction[];
  maskPII: boolean;
  onViewAll?: () => void;
  onPageChange?: (page: number) => void;
  currentPage?: number;
  pageSize?: number;
  totalItems?: number;
}

const TransactionTable: React.FC<TransactionTableProps> = ({ 
  transactions, 
  maskPII, 
  onViewAll, 
  onPageChange,
  currentPage = 1,
  pageSize = 20
}) => {
  const maskCC = (cc: string) => {
    if (!cc) return "N/A";
    if (!maskPII) return cc;
    return `**** **** **** ${cc.slice(-4)}`;
  };

  return (
    <div className="glass-card" style={{ padding: '24px', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.1rem' }}>Transaction Activity</h3>
        {onViewAll && (
          <button 
            onClick={onViewAll}
            className="btn" 
            style={{ fontSize: '0.8rem', color: 'var(--primary)', cursor: 'pointer' }}
          >
            View All
          </button>
        )}
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <th style={{ padding: '12px 16px' }}>TRANSACTION ID</th>
              <th style={{ padding: '12px 16px' }}>CUSTOMER CARD</th>
              <th style={{ padding: '12px 16px' }}>MERCHANT</th>
              <th style={{ padding: '12px 16px' }}>CATEGORY</th>
              <th style={{ padding: '12px 16px' }}>AMOUNT</th>
              <th style={{ padding: '12px 16px' }}>DATE</th>
              <th style={{ padding: '12px 16px' }}>STATUS</th>
              <th style={{ padding: '12px 16px' }}></th>
            </tr>
          </thead>
          <tbody>
            {transactions.length > 0 ? transactions.map((tx) => (
              <tr key={tx.trans_num} style={{ 
                borderBottom: '1px solid var(--glass-border)', 
                fontSize: '0.9rem',
                backgroundColor: tx.is_fraud ? 'rgba(239, 68, 68, 0.05)' : 'transparent',
                transition: 'background 0.2s ease'
              }} className="table-row-hover">
                <td style={{ padding: '16px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                  {tx.trans_num.slice(0, 8)}...
                </td>
                <td style={{ padding: '16px', fontFamily: 'monospace' }}>
                  {maskCC(tx.cc_num)}
                </td>
                <td style={{ padding: '16px' }}>{tx.merchant.replace('fraud_', '')}</td>
                <td style={{ padding: '16px' }}>
                  <span style={{ 
                    padding: '4px 8px', 
                    backgroundColor: 'var(--bg-accent)', 
                    borderRadius: '6px', 
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)'
                  }}>
                    {tx.category}
                  </span>
                </td>
                <td style={{ padding: '16px', fontWeight: 600 }}>
                  ${tx.amt.toFixed(2)}
                </td>
                <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                  {new Date(tx.trans_date_trans_time).toLocaleDateString()}
                </td>
                <td style={{ padding: '16px' }}>
                  {tx.is_fraud ? (
                    <span className="tag tag-fraud" style={{ display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                      <ShieldAlert size={12} /> FRAUD
                    </span>
                  ) : (
                    <span className="tag tag-safe" style={{ display: 'flex', alignItems: 'center', gap: '4px', width: 'fit-content' }}>
                      <Shield size={12} /> SECURE
                    </span>
                  )}
                </td>
                <td style={{ padding: '16px' }}>
                  <MoreVertical size={16} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} />
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={8} style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No transactions found.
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

export default TransactionTable;
