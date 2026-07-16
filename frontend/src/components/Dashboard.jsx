import React, { useState, useEffect } from 'react'
import SearchForm from './SearchForm'
import LeadsTable from './LeadsTable'
import api, { setAuthToken } from '../api'

function Dashboard({ token, onLogout }) {
  const [leads, setLeads] = useState([])
  const [sessionId, setSessionId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [progress, setProgress] = useState(0)
  const [progressStatus, setProgressStatus] = useState('Idle')
  const [progressDetails, setProgressDetails] = useState('')
  const [stats, setStats] = useState({ total: 0, cities: 0, categories: 0 })
  
  setAuthToken(token)
  
  useEffect(() => {
    let interval = null;
    if (loading) {
      interval = setInterval(async () => {
        try {
          const res = await api.get('/search/progress');
          if (res.data) {
            if (res.data.progress !== undefined) setProgress(Math.min(res.data.progress, 100));
            if (res.data.done !== undefined && res.data.total !== undefined) {
              setProgressDetails(`${res.data.done}/${res.data.total} leads processed`);
            }
            if (res.data.status) setProgressStatus(res.data.status);
          }
        } catch (e) {}
      }, 1000);
    } else {
      setProgress(0);
      setProgressStatus('Idle');
      setProgressDetails('');
    }
    return () => clearInterval(interval);
  }, [loading]);
  
  const handleSearch = async (data) => {
    setLoading(true);
    setLeads([]);
    setProgress(0);
    setProgressStatus('Searching...');
    setProgressDetails('Connecting to Google...');
    try {
      const res = await api.post('/search', data);
      setLeads(res.data.leads);
      setSessionId(res.data.sessionId);
      setStats({
        total: res.data.leads.length,
        cities: new Set(res.data.leads.map(l => l.address?.split(',')[0]?.trim() || 'Unknown')).size,
        categories: new Set(res.data.leads.map(l => l.company_name?.split(' ')[0] || 'Unknown')).size
      });
      loadHistory();
      setProgress(100);
      setProgressStatus('✅ Done!');
      setProgressDetails(`${res.data.leads.length} leads found`);
    } catch (err) {
      alert('Search failed: ' + (err.response?.data?.error || err.message));
      setProgressStatus('❌ Failed');
      setProgressDetails('Please try again');
    } finally {
      setTimeout(() => setLoading(false), 500);
    }
  };
  
  const loadHistory = async () => {
    try {
      const res = await api.get('/search/history');
      setHistory(res.data);
    } catch (err) {}
  };
  
  const exportLeads = async () => {
    if (!sessionId) return;
    try {
      const res = await api.get(`/leads/export/${sessionId}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `leads_${sessionId}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Export failed: ' + err.message);
    }
  };
  
  React.useEffect(() => { loadHistory(); }, []);
  
  // Format date
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString('en-PK', { 
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };
  
  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #0c0c1d 0%, #1a1a3e 50%, #2d1b69 100%)',
      padding: '20px'
    }}>
      <div style={{ 
        maxWidth: '1400px', 
        margin: '0 auto',
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        padding: '30px',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 30px 80px rgba(0,0,0,0.5)'
      }}>
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '30px',
          paddingBottom: '20px',
          borderBottom: '1px solid rgba(255,255,255,0.08)'
        }}>
          <div>
            <h1 style={{ fontSize: '32px', margin: 0, color: '#fff', fontWeight: '700' }}>
              🚀 B2B Lead Scraper
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.5)', margin: '5px 0 0 0', fontSize: '14px' }}>
              Find your next customer in seconds
            </p>
          </div>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <span style={{ color: 'rgba(255,255,255,0.7)' }}>👋 Admin</span>
            <button
              onClick={onLogout}
              style={{
                padding: '10px 25px',
                background: 'rgba(255,255,255,0.1)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '12px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px',
                transition: 'all 0.3s'
              }}
            >
              Logout
            </button>
          </div>
        </div>
        
        {/* 🔥 Professional Loading Bar */}
        {loading && (
          <div style={{ marginBottom: '24px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.06)',
              borderRadius: '16px',
              overflow: 'hidden',
              padding: '4px',
              boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.3)'
            }}>
              <div style={{
                width: `${Math.min(progress, 100)}%`,
                height: '42px',
                background: 'linear-gradient(90deg, #667eea, #764ba2, #f093fb)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                color: 'white',
                fontWeight: '700',
                fontSize: '16px',
                letterSpacing: '0.5px',
                textShadow: '0 1px 4px rgba(0,0,0,0.3)',
                boxShadow: '0 0 30px rgba(102,126,234,0.3)'
              }}>
                {progressStatus} {Math.min(progress, 100)}%
              </div>
            </div>
            {progressDetails && (
              <div style={{ 
                color: 'rgba(255,255,255,0.5)', 
                fontSize: '13px', 
                marginTop: '8px',
                textAlign: 'center',
                letterSpacing: '0.3px'
              }}>
                {progressDetails}
              </div>
            )}
          </div>
        )}
        
        {/* Stats Cards */}
        {leads.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px',
            marginBottom: '30px'
          }}>
            <div style={{
              background: 'rgba(102, 126, 234, 0.15)',
              backdropFilter: 'blur(10px)',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid rgba(102, 126, 234, 0.2)',
              color: 'white',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '40px', fontWeight: 'bold', background: 'linear-gradient(135deg, #667eea, #764ba2)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {stats.total}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.6 }}>Total Leads</div>
            </div>
            <div style={{
              background: 'rgba(245, 87, 108, 0.15)',
              backdropFilter: 'blur(10px)',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid rgba(245, 87, 108, 0.2)',
              color: 'white',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '40px', fontWeight: 'bold', background: 'linear-gradient(135deg, #f093fb, #f5576c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {stats.cities}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.6 }}>Cities</div>
            </div>
            <div style={{
              background: 'rgba(79, 172, 254, 0.15)',
              backdropFilter: 'blur(10px)',
              padding: '20px',
              borderRadius: '16px',
              border: '1px solid rgba(79, 172, 254, 0.2)',
              color: 'white',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '40px', fontWeight: 'bold', background: 'linear-gradient(135deg, #4facfe, #00f2fe)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {stats.categories}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.6 }}>Categories</div>
            </div>
          </div>
        )}
        
        <SearchForm onSearch={handleSearch} loading={loading} />
        
        {leads.length > 0 && (
          <div style={{ marginTop: '30px' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h2 style={{ fontSize: '22px', color: 'white', fontWeight: '600' }}>
                📊 Found <span style={{ color: '#667eea' }}>{leads.length}</span> Leads
              </h2>
              <button
                onClick={exportLeads}
                style={{
                  padding: '12px 32px',
                  background: 'linear-gradient(135deg, #27ae60, #2ecc71)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  boxShadow: '0 4px 15px rgba(39, 174, 96, 0.3)'
                }}
              >
                📊 Export Excel
              </button>
            </div>
            <LeadsTable leads={leads} />
          </div>
        )}
        
        {/* 🔥 History with Timestamps */}
        {history.length > 0 && (
          <div style={{ marginTop: '30px' }}>
            <h2 style={{ fontSize: '20px', color: 'white', fontWeight: '600', marginBottom: '15px' }}>
              📋 Search History
            </h2>
            <div style={{ 
              background: 'rgba(255,255,255,0.05)',
              backdropFilter: 'blur(10px)',
              padding: '20px', 
              borderRadius: '16px',
              maxHeight: '300px',
              overflowY: 'auto',
              border: '1px solid rgba(255,255,255,0.06)'
            }}>
              {history.map((item) => (
                <div key={item.id} style={{ 
                  padding: '10px 0', 
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  color: 'rgba(255,255,255,0.8)',
                  flexWrap: 'wrap'
                }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <strong style={{ color: 'white' }}>{item.business}</strong>
                    <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
                      in {item.city}
                    </span>
                    <span style={{ 
                      background: 'rgba(255,255,255,0.06)',
                      padding: '2px 10px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      color: 'rgba(255,255,255,0.4)'
                    }}>
                      {formatDate(item.created_at)}
                    </span>
                  </span>
                  <span style={{ 
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    color: 'white',
                    padding: '2px 14px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {item.total_found} leads
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
