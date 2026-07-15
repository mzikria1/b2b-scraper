import React, { useState } from 'react'
import SearchForm from './SearchForm'
import LeadsTable from './LeadsTable'
import api, { setAuthToken } from '../api'

function Dashboard({ token, onLogout }) {
  const [leads, setLeads] = useState([])
  const [sessionId, setSessionId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  
  setAuthToken(token)
  
  const handleSearch = async (data) => {
    setLoading(true)
    try {
      const res = await api.post('/search', data)
      setLeads(res.data.leads)
      setSessionId(res.data.sessionId)
      loadHistory()
    } catch (err) {
      alert('Search failed: ' + (err.response?.data?.error || err.message))
    } finally {
      setLoading(false)
    }
  }
  
  const loadHistory = async () => {
    try {
      const res = await api.get('/search/history')
      setHistory(res.data)
    } catch (err) {
      console.error('Failed to load history:', err)
    }
  }
  
  const exportLeads = async () => {
    if (!sessionId) return
    try {
      const res = await api.get(`/leads/export/${sessionId}`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `leads_${sessionId}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      alert('Export failed: ' + err.message)
    }
  }
  
  React.useEffect(() => { loadHistory() }, [])
  
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px' }}>🚀 B2B Lead Scraper</h1>
        <button
          onClick={onLogout}
          style={{
            padding: '8px 20px',
            background: '#e74c3c',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>
      
      <SearchForm onSearch={handleSearch} loading={loading} />
      
      {leads.length > 0 && (
        <div style={{ marginTop: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2>Found {leads.length} Leads</h2>
            <button
              onClick={exportLeads}
              style={{
                padding: '8px 20px',
                background: '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              📊 Export Excel
            </button>
          </div>
          <LeadsTable leads={leads} />
        </div>
      )}
      
      {history.length > 0 && (
        <div style={{ marginTop: '32px' }}>
          <h2 style={{ fontSize: '18px', marginBottom: '12px' }}>📋 Search History</h2>
          <div style={{ background: 'white', padding: '16px', borderRadius: '8px' }}>
            {history.map((item) => (
              <div key={item.id} style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
                <strong>{item.business}</strong> in {item.city}, {item.country} — {item.total_found} leads
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
