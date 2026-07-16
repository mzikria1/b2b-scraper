import jwt from 'jsonwebtoken';
import { getDB } from './db.js';

const SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-this';

export async function loginUser(username, password) {
  try {
    const db = getDB();
    const [rows] = await db.query('SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);
    
    if (rows.length === 0) {
      console.log('❌ Invalid login attempt:', username);
      return null;
    }
    
    const user = rows[0];
    console.log('✅ Login successful:', username);
    
    const token = jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: '7d' });
    return { token, user: { id: user.id, username: user.username } };
  } catch (error) {
    console.error('Login error:', error);
    return null;
  }
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

export function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const token = auth.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  req.user = decoded;
  next();
}
