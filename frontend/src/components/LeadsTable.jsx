import React from 'react'

function LeadsTable({ leads }) {
  return (
    <div style={{ overflowX: 'auto', background: 'white', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f8f9fa' }}>
            <th style={{ padding: '12px 16px', textAlign: 'left' }}>#</th>
            <th style={{ padding: '12px 16px', textAlign: 'left' }}>Company</th>
            <th style={{ padding: '12px 16px', textAlign: 'left' }}>Phone</th>
            <th style={{ padding: '12px 16px', textAlign: 'left' }}>Email</th>
            <th style={{ padding: '12px 16px', textAlign: 'left' }}>Website</th>
            <th style={{ padding: '12px 16px', textAlign: 'left' }}>Address</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead, index) => (
            <tr key={index} style={{ borderTop: '1px solid #eee' }}>
              <td style={{ padding: '10px 16px' }}>{index + 1}</td>
              <td style={{ padding: '10px 16px', fontWeight: '500' }}>{lead.company_name || 'N/A'}</td>
              <td style={{ padding: '10px 16px' }}>{lead.phone || 'N/A'}</td>
              <td style={{ padding: '10px 16px' }}>
                {lead.email && lead.email !== 'N/A' ? (
                  <a href={`mailto:${lead.email}`} style={{ color: '#667eea' }}>{lead.email}</a>
                ) : 'N/A'}
              </td>
              <td style={{ padding: '10px 16px' }}>
                {lead.website && lead.website !== 'N/A' ? (
                  <a href={lead.website} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>
                    Visit
                  </a>
                ) : 'N/A'}
              </td>
              <td style={{ padding: '10px 16px', fontSize: '14px' }}>{lead.address || 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default LeadsTable
