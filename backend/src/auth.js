import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { getDB } from './db.js';

const SECRET = process.env.JWT_SECRET || 'secret';

export async function loginUser(username, password) {
  const db = getDB();
  const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
  
  if (rows.length === 0) return null;
  
  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return null;
  
  const token = jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: '7d' });
  return { token, user: { id: user.id, username: user.username } };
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
  if (!auth) return res.status(401).json({ error: 'No token provided' });
  
  const token = auth.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded) return res.status(401).json({ error: 'Invalid token' });
  
  req.user = decoded;
  next();
}
