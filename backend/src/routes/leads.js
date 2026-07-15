import express from 'express';
import { authMiddleware } from '../auth.js';
import { getDB } from '../db.js';
import { exportToExcel } from '../utils/excel.js';

const router = express.Router();

router.get('/:sessionId', authMiddleware, async (req, res) => {
  const db = getDB();
  const [rows] = await db.query(
    `SELECT * FROM leads WHERE session_id = ? ORDER BY id DESC`,
    [req.params.sessionId]
  );
  res.json(rows);
});

router.get('/export/:sessionId', authMiddleware, async (req, res) => {
  const db = getDB();
  const [rows] = await db.query(
    `SELECT * FROM leads WHERE session_id = ?`,
    [req.params.sessionId]
  );
  
  if (rows.length === 0) {
    return res.status(404).json({ error: 'No leads found for export' });
  }
  
  const buffer = await exportToExcel(rows);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=leads_${req.params.sessionId}.xlsx`);
  res.send(buffer);
});

export default router;
