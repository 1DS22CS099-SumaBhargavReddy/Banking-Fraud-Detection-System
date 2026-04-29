import React, { useState } from 'react';
import { Play, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';
import axios from 'axios';

const SimulationPanel: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const simulate = async (type: 'fraud' | 'safe') => {
    setLoading(true);
    setResult(null);
    
    // Sample data for simulation
    const data = type === 'fraud' ? {
      cc_num: "4613314721966",
      merchant: "Rutherford-Mertz",
      category: "grocery_pos",
      amt: 5000.00,
      lat: 36.43,
      long: -81.18,
      merch_lat: 60.43, // Much larger distance
      merch_long: -120.18 
    } : {
      cc_num: "2703186189652095",
      merchant: "Rippin, Kub and Mann",
      category: "misc_net",
      amt: 4.97,
      lat: 36.01,
      long: -82.05,
      merch_lat: 36.011,
      merch_long: -82.048 // Local
    };

    try {
      const response = await axios.post('http://localhost:8002/api/simulate', data);
      setResult(response.data);
    } catch (err) {
      console.error(err);
      alert('Simulation failed. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Play size={20} color="var(--primary)" />
        Fraud Simulation Engine
      </h3>
      
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        Trigger real-time transaction scoring using the trained Random Forest model.
      </p>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button 
          onClick={() => simulate('fraud')}
          disabled={loading}
          className="btn btn-danger"
          style={{ flex: 1, justifyContent: 'center' }}
        >
          {loading ? <RefreshCw className="animate-spin" size={18} /> : <ShieldAlert size={18} />}
          Simulate Fraud
        </button>
        <button 
          onClick={() => simulate('safe')}
          disabled={loading}
          className="btn btn-primary"
          style={{ flex: 1, justifyContent: 'center', backgroundColor: 'var(--success)', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)' }}
        >
          {loading ? <RefreshCw className="animate-spin" size={18} /> : <CheckCircle size={18} />}
          Simulate Safe
        </button>
      </div>

      {result && (
        <div style={{ 
          padding: '16px', 
          borderRadius: '12px', 
          backgroundColor: result.is_fraud ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          border: `1px solid ${result.is_fraud ? 'var(--danger)' : 'var(--success)'}`,
          animation: 'fadeIn 0.5s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontWeight: 600, color: result.is_fraud ? 'var(--danger)' : 'var(--success)' }}>
              {result.message}
            </span>
            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
              Prob: {(result.probability * 100).toFixed(1)}%
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            TX: {result.trans_num}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SimulationPanel;
