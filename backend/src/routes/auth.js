import express from 'express';
import { loginUser } from '../auth.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  
  const result = await loginUser(username, password);
  if (!result) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  res.json(result);
});

export default router;
