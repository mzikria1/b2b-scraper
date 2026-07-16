import express from 'express';
import { authMiddleware } from '../auth.js';
import { getDB } from '../db.js';
import { searchGooglePlaces, searchMultipleCities, setProgressCallback } from '../googlePlaces.js';

const router = express.Router();

let currentProgress = { status: 'Idle', progress: 0, done: 0, total: 0 };

router.post('/', authMiddleware, async (req, res) => {
  const { business, city, cities, maxResults = 100 } = req.body;
  const userId = req.user.id;
  
  if (!business) {
    return res.status(400).json({ error: 'Business is required' });
  }
  
  try {
    const db = getDB();
    
    let leads = [];
    let searchCity = city || 'All';
    
    currentProgress = { status: 'Starting search...', progress: 5, done: 0, total: 0 };
    setProgressCallback((progress) => {
      currentProgress = { ...currentProgress, ...progress };
    });
    
    if (cities && cities.length > 0) {
      leads = await searchMultipleCities(business, cities, Math.floor(maxResults / cities.length));
      searchCity = cities.join(', ');
    } else if (city) {
      leads = await searchGooglePlaces(business, city, maxResults);
    } else {
      return res.status(400).json({ error: 'City is required' });
    }
    
    if (!leads || leads.length === 0) {
      return res.status(404).json({ error: 'No leads found' });
    }
    
    const [sessionResult] = await db.query(
      `INSERT INTO search_sessions (user_id, business, city, country) VALUES (?, ?, ?, ?)`,
      [userId, business, searchCity, 'Pakistan']
    );
    const sessionId = sessionResult.insertId;
    
    // Batch insert
    const batchSize = 20;
    for (let i = 0; i < leads.length; i += batchSize) {
      const batch = leads.slice(i, i + batchSize);
      for (const lead of batch) {
        await db.query(
          `INSERT INTO leads (session_id, company_name, phone, email, website, address, instagram, facebook, linkedin, map_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            sessionId,
            lead.company_name,
            lead.phone,
            lead.email,
            lead.website,
            lead.address,
            lead.instagram,
            lead.facebook,
            lead.linkedin,
            lead.map_url
          ]
        );
      }
      currentProgress = { 
        status: `Saving ${Math.min(i + batchSize, leads.length)}/${leads.length} leads...`,
        progress: 90 + Math.round((i + batchSize) / leads.length * 10),
        done: Math.min(i + batchSize, leads.length),
        total: leads.length
      };
    }
    
    await db.query(
      `UPDATE search_sessions SET total_found = ? WHERE id = ?`,
      [leads.length, sessionId]
    );
    
    currentProgress = { status: '✅ Done!', progress: 100, done: leads.length, total: leads.length };
    
    res.json({ 
      success: true, 
      sessionId,
      total: leads.length,
      leads: leads.slice(0, maxResults)
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed: ' + error.message });
  }
});

router.get('/progress', authMiddleware, (req, res) => {
  res.json(currentProgress);
});

router.get('/history', authMiddleware, async (req, res) => {
  const db = getDB();
  const [rows] = await db.query(
    `SELECT * FROM search_sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`,
    [req.user.id]
  );
  res.json(rows);
});

export default router;
