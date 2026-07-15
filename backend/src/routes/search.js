import express from 'express';
import { authMiddleware } from '../auth.js';
import { getDB } from '../db.js';
import { scrapeGoogleMaps } from '../scraper.js';

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  const { business, city, country } = req.body;
  const userId = req.user.id;
  
  if (!business || !city || !country) {
    return res.status(400).json({ error: 'Business, city, and country are required' });
  }
  
  try {
    // Create search session
    const db = getDB();
    const [sessionResult] = await db.query(
      `INSERT INTO search_sessions (user_id, business, city, country) VALUES (?, ?, ?, ?)`,
      [userId, business, city, country]
    );
    const sessionId = sessionResult.insertId;
    
    // Scrape leads
    const leads = await scrapeGoogleMaps(business, city, country);
    
    // Save leads
    for (const lead of leads) {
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
    
    // Update session count
    await db.query(
      `UPDATE search_sessions SET total_found = ? WHERE id = ?`,
      [leads.length, sessionId]
    );
    
    res.json({ 
      success: true, 
      sessionId,
      total: leads.length,
      leads 
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed: ' + error.message });
  }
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
