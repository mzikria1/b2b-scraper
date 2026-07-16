import React, { useState } from 'react'

function SearchForm({ onSearch, loading }) {
  const [business, setBusiness] = useState('BPO')
  const [city, setCity] = useState('Lahore')
  const [multipleCities, setMultipleCities] = useState(false)
  const [citiesList, setCitiesList] = useState('Lahore, Karachi, Islamabad')
  const [maxResults, setMaxResults] = useState(100)
  
  const handleSubmit = (e) => {
    e.preventDefault()
    
    const searchData = {
      business,
      country: 'Pakistan', // Fixed
      maxResults: parseInt(maxResults)
    }
    
    if (multipleCities) {
      searchData.cities = citiesList.split(',').map(c => c.trim()).filter(c => c)
    } else {
      searchData.city = city
    }
    
    onSearch(searchData)
  }
  
  return (
    <form onSubmit={handleSubmit} style={{
      background: 'rgba(255,255,255,0.06)',
      backdropFilter: 'blur(10px)',
      padding: '28px',
      borderRadius: '20px',
      border: '1px solid rgba(255,255,255,0.08)'
    }}>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: multipleCities ? '1fr 2fr' : '1fr 1fr',
        gap: '16px', 
        alignItems: 'end' 
      }}>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: 'rgba(255,255,255,0.7)' }}>
            Business Category
          </label>
          <input
            type="text"
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            style={{
              width: '100%',
              padding: '14px 18px',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              fontSize: '16px',
              background: 'rgba(255,255,255,0.05)',
              color: 'white',
              transition: 'border-color 0.3s',
              outline: 'none'
            }}
            placeholder="e.g. Dentist, BPO, Restaurant"
            required
          />
        </div>
        
        {!multipleCities ? (
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: 'rgba(255,255,255,0.7)' }}>
              City (Pakistan)
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 18px',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                fontSize: '16px',
                background: 'rgba(255,255,255,0.05)',
                color: 'white',
                transition: 'border-color 0.3s',
                outline: 'none'
              }}
              placeholder="e.g. Lahore, Karachi"
              required
            />
          </div>
        ) : (
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: 'rgba(255,255,255,0.7)' }}>
              Cities (comma separated)
            </label>
            <input
              type="text"
              value={citiesList}
              onChange={(e) => setCitiesList(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 18px',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                fontSize: '16px',
                background: 'rgba(255,255,255,0.05)',
                color: 'white',
                transition: 'border-color 0.3s',
                outline: 'none'
              }}
              placeholder="Lahore, Karachi, Islamabad"
              required
            />
          </div>
        )}
        
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: 'rgba(255,255,255,0.7)' }}>
            Max Results
          </label>
          <select
            value={maxResults}
            onChange={(e) => setMaxResults(e.target.value)}
            style={{
              width: '100%',
              padding: '14px 18px',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              fontSize: '16px',
              background: 'rgba(255,255,255,0.05)',
              color: 'white',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="20" style={{ background: '#1a1a3e' }}>⚡ 20 leads (Fast)</option>
            <option value="50" style={{ background: '#1a1a3e' }}>🔥 50 leads</option>
            <option value="100" selected style={{ background: '#1a1a3e' }}>🚀 100 leads</option>
            <option value="200" style={{ background: '#1a1a3e' }}>💪 200 leads</option>
            <option value="500" style={{ background: '#1a1a3e' }}>🏆 500 leads (Max)</option>
          </select>
        </div>
      </div>
      
      <div style={{ marginTop: '20px', display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)' }}>
          <input
            type="checkbox"
            checked={multipleCities}
            onChange={(e) => setMultipleCities(e.target.checked)}
            style={{ width: '20px', height: '20px', accentColor: '#667eea' }}
          />
          <span style={{ fontWeight: '500' }}>🌍 Multiple Cities</span>
        </label>
        
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '14px 50px',
            background: loading ? 'rgba(102,126,234,0.4)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '14px',
            fontSize: '18px',
            fontWeight: '700',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.3s',
            boxShadow: loading ? 'none' : '0 8px 30px rgba(102,126,234,0.4)',
            flex: 1,
            letterSpacing: '0.5px'
          }}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
              <span className="spinner" style={{
                display: 'inline-block',
                width: '20px',
                height: '20px',
                border: '3px solid rgba(255,255,255,0.3)',
                borderTopColor: 'white',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
              }}></span>
              Searching...
            </span>
          ) : (
            '🔍 Search'
          )}
        </button>
      </div>
      
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </form>
  )
}

export default SearchForm
