import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import StatCard from './components/StatCard';
import TransactionTable from './components/TransactionTable';
import SimulationPanel from './components/SimulationPanel';
import CustomerTable from './components/CustomerTable';
import { 
  Users, 
  CreditCard, 
  ShieldAlert, 
  TrendingUp,
  Activity,
  AlertTriangle,
  BarChart3
} from 'lucide-react';
import axios from 'axios';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8002/api';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [maskPII, setMaskPII] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [pageTrans, setPageTrans] = useState(1);
  const [pageAlerts, setPageAlerts] = useState(1);
  const [pageCust, setPageCust] = useState(1);
  const pageSize = 20;

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); 
    return () => clearInterval(interval);
  }, [pageTrans, pageAlerts, pageCust, activeTab]);

  const fetchData = async () => {
    try {
      const offsetTrans = (pageTrans - 1) * pageSize;
      const offsetAlerts = (pageAlerts - 1) * pageSize;
      const offsetCust = (pageCust - 1) * 10; // Customers 10 per page for better UI
      
      const [statsRes, transRes, alertsRes, custRes] = await Promise.all([
        axios.get(`${API_BASE}/stats`),
        axios.get(`${API_BASE}/transactions?limit=${pageSize}&offset=${offsetTrans}`),
        axios.get(`${API_BASE}/alerts?limit=${pageSize}&offset=${offsetAlerts}`),
        axios.get(`${API_BASE}/customers?limit=10&offset=${offsetCust}`)
      ]);
      setStats(statsRes.data);
      setTransactions(transRes.data);
      setAlerts(alertsRes.data);
      setCustomers(custRes.data);
    } catch (err) {
      console.error('Failed to fetch data', err);
    }
  };

  // Mock chart data (in a real app, this would come from the backend)
  const chartData = [
    { name: 'Mon', transactions: 400, fraud: 24 },
    { name: 'Tue', transactions: 300, fraud: 13 },
    { name: 'Wed', transactions: 200, fraud: 98 },
    { name: 'Thu', transactions: 278, fraud: 39 },
    { name: 'Fri', transactions: 189, fraud: 48 },
    { name: 'Sat', transactions: 239, fraud: 38 },
    { name: 'Sun', transactions: 349, fraud: 43 },
  ];

  return (
    <div className="app-container" style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main style={{ 
        flex: 1, 
        marginLeft: 'var(--sidebar-width)', 
        display: 'flex', 
        flexDirection: 'column' 
      }}>
        <Header maskPII={maskPII} setMaskPII={setMaskPII} />
        
        <div className="content" style={{ padding: '32px' }}>
          {activeTab === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Security Overview</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>Monitoring live financial streams for suspicious patterns.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                   <div style={{ 
                     display: 'flex', 
                     alignItems: 'center', 
                     gap: '8px', 
                     padding: '8px 16px', 
                     borderRadius: '10px', 
                     backgroundColor: 'rgba(16, 185, 129, 0.1)',
                     color: 'var(--success)',
                     fontSize: '0.85rem',
                     fontWeight: 600
                   }}>
                     <Activity size={16} /> SYSTEM LIVE
                   </div>
                </div>
              </div>

              {/* KPI Cards */}
              <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                <StatCard 
                  title="Total Transactions" 
                  value={stats?.total_transactions.toLocaleString() || '...'} 
                  icon={CreditCard} 
                  trend="12.5%" 
                  trendType="down"
                />
                <StatCard 
                  title="Fraud Flagged" 
                  value={stats?.total_fraud || '...'} 
                  icon={ShieldAlert} 
                  trend="2.4%" 
                  trendType="up"
                  color="var(--danger)"
                />
                <StatCard 
                  title="Active Alerts" 
                  value={stats?.active_alerts || '0'} 
                  icon={AlertTriangle} 
                  color="var(--warning)"
                />
                <StatCard 
                  title="Total Volume" 
                  value={`$${(stats?.total_volume / 1000000).toFixed(2)}M` || '...'} 
                  icon={TrendingUp} 
                  trend="5.2%" 
                  trendType="down"
                />
              </div>

              {/* Charts Section */}
              <div style={{ display: 'flex', gap: '24px' }}>
                <div className="glass-card" style={{ flex: 2, padding: '24px', height: '400px' }}>
                  <h3 style={{ marginBottom: '24px', fontSize: '1rem' }}>Transaction Velocity vs Fraud Flags</h3>
                  <ResponsiveContainer width="100%" height="85%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorTrans" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                        itemStyle={{ color: 'var(--text-primary)' }}
                      />
                      <Area type="monotone" dataKey="transactions" stroke="var(--primary)" fillOpacity={1} fill="url(#colorTrans)" />
                      <Area type="monotone" dataKey="fraud" stroke="var(--danger)" fill="transparent" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
                   <SimulationPanel />
                </div>
              </div>

              {/* Recent Transactions */}
              <TransactionTable 
                transactions={transactions.slice(0, 5)} 
                maskPII={maskPII} 
                onViewAll={() => setActiveTab('transactions')}
              />
            </div>
          )}

          {activeTab === 'transactions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h1>Transaction History</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>Total: {stats?.total_transactions || 0}</p>
               </div>
               <TransactionTable 
                transactions={transactions} 
                maskPII={maskPII} 
                onPageChange={(p) => setPageTrans(p)}
                currentPage={pageTrans}
                pageSize={pageSize}
               />
            </div>
          )}

          {activeTab === 'alerts' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
               <h1>Fraud Alerts</h1>
               <TransactionTable 
                transactions={alerts} 
                maskPII={maskPII} 
                onPageChange={(p) => setPageAlerts(p)}
                currentPage={pageAlerts}
                pageSize={pageSize}
               />
            </div>
          )}

          {activeTab === 'customers' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h1>Customer Risk Profiles</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>AI-driven security scoring</p>
               </div>
               <CustomerTable 
                customers={customers} 
                onPageChange={(p) => setPageCust(p)}
                currentPage={pageCust}
                pageSize={10}
               />
            </div>
          )}

          {activeTab === 'analytics' && (
             <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                <BarChart3 size={64} color="var(--text-muted)" style={{ marginBottom: '20px' }} />
                <h2>BI Analytics Export</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Download the latest processed dataset for Power BI or Tableau.</p>
                <button 
                  onClick={async () => {
                    try {
                      const res = await axios.get(`${API_BASE}/analytics/export`, { responseType: 'blob' });
                      const url = window.URL.createObjectURL(new Blob([res.data]));
                      const link = document.createElement('a');
                      link.href = url;
                      link.setAttribute('download', 'banking_fraud_analytics.csv');
                      document.body.appendChild(link);
                      link.click();
                      link.remove();
                    } catch (err) {
                      alert('Export failed. Check console for details.');
                      console.error(err);
                    }
                  }}
                  className="btn btn-primary"
                  style={{ margin: '0 auto' }}
                >
                  Export CSV
                </button>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
