import React, { useState } from 'react'

function SearchForm({ onSearch, loading }) {
  const [business, setBusiness] = useState('Dentist')
  const [city, setCity] = useState('Lahore')
  const [country, setCountry] = useState('Pakistan')
  
  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch({ business, city, country })
  }
  
  return (
    <form onSubmit={handleSubmit} style={{
      background: 'white',
      padding: '24px',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500' }}>Business</label>
          <input
            type="text"
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '16px'
            }}
            placeholder="e.g. Dentist, Restaurant"
            required
          />
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500' }}>City</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '16px'
            }}
            placeholder="e.g. Lahore, Dubai"
            required
          />
        </div>
        
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500' }}>Country</label>
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '16px'
            }}
            placeholder="e.g. Pakistan, UAE"
            required
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '10px 32px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? '🔍 Searching...' : '🔍 Search'}
        </button>
      </div>
    </form>
  )
}

export default SearchForm
