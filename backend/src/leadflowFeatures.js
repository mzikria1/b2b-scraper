import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== FEATURE 1: Memory Guard =====
export class MemoryGuard {
  constructor(thresholdMB = 1500) {
    this.thresholdMB = thresholdMB;
    this.checkInterval = 10000; // 10 seconds
    this.lastCheck = Date.now();
  }

  check() {
    const now = Date.now();
    if (now - this.lastCheck < this.checkInterval) return false;
    this.lastCheck = now;

    const used = process.memoryUsage();
    const usedMB = used.rss / 1024 / 1024;
    
    if (usedMB > this.thresholdMB) {
      console.log(`⚠️ Memory Guard: ${usedMB.toFixed(0)}MB > ${this.thresholdMB}MB - Triggering cleanup`);
      return true;
    }
    return false;
  }

  static cleanup() {
    if (global.gc) {
      global.gc();
      console.log('🧹 Memory Guard: Garbage collection triggered');
    }
    // Clear module cache for large modules
    const cacheKeys = Object.keys(require.cache);
    for (const key of cacheKeys) {
      if (key.includes('node_modules')) continue;
      delete require.cache[key];
    }
  }
}

// ===== FEATURE 2: Watchdog Auto-Restart =====
export class Watchdog {
  constructor(timeoutMs = 300000) { // 5 minutes
    this.timeoutMs = timeoutMs;
    this.timer = null;
    this.lastProgress = Date.now();
    this.stallCount = 0;
  }

  feed() {
    this.lastProgress = Date.now();
    this.stallCount = 0;
  }

  check() {
    const elapsed = Date.now() - this.lastProgress;
    if (elapsed > this.timeoutMs) {
      this.stallCount++;
      console.log(`⏰ Watchdog: No progress for ${(elapsed/1000).toFixed(0)}s (stall #${this.stallCount})`);
      if (this.stallCount >= 3) {
        console.log('🔄 Watchdog: Forcing restart...');
        process.exit(42);
      }
      return true;
    }
    return false;
  }

  start() {
    this.timer = setInterval(() => this.check(), 10000);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

// ===== FEATURE 3: Batch Writer =====
export class BatchWriter {
  constructor(db, batchSize = 20) {
    this.db = db;
    this.batchSize = batchSize;
    this.buffer = [];
    this.interval = null;
  }

  async add(item) {
    this.buffer.push(item);
    if (this.buffer.length >= this.batchSize) {
      await this.flush();
    }
  }

  async flush() {
    if (this.buffer.length === 0) return;
    
    const batch = this.buffer.slice(0, this.batchSize);
    this.buffer = this.buffer.slice(this.batchSize);
    
    try {
      await this.db.query(
        `INSERT INTO leads (session_id, company_name, phone, email, website, address, instagram, facebook, linkedin, map_url)
         VALUES ${batch.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ')}`,
        batch.flatMap(l => [
          l.session_id,
          l.company_name,
          l.phone,
          l.email,
          l.website,
          l.address,
          l.instagram,
          l.facebook,
          l.linkedin,
          l.map_url
        ])
      );
      console.log(`📦 BatchWriter: Saved ${batch.length} leads`);
    } catch (error) {
      console.error('❌ BatchWriter error:', error.message);
    }
  }

  start() {
    this.interval = setInterval(() => this.flush(), 5000);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }
}

// ===== FEATURE 4: Proxy Support =====
export class ProxyManager {
  constructor(proxies = []) {
    this.proxies = proxies;
    this.currentIndex = 0;
  }

  getNext() {
    if (this.proxies.length === 0) return null;
    const proxy = this.proxies[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.proxies.length;
    return proxy;
  }

  addProxy(proxy) {
    this.proxies.push(proxy);
  }

  getRandom() {
    if (this.proxies.length === 0) return null;
    return this.proxies[Math.floor(Math.random() * this.proxies.length)];
  }
}

// ===== FEATURE 5: Rate Limiter =====
export class RateLimiter {
  constructor(maxRequests = 10, timeWindowMs = 60000) {
    this.maxRequests = maxRequests;
    this.timeWindowMs = timeWindowMs;
    this.requests = [];
  }

  async wait() {
    const now = Date.now();
    this.requests = this.requests.filter(t => now - t < this.timeWindowMs);
    
    if (this.requests.length >= this.maxRequests) {
      const oldest = this.requests[0];
      const waitTime = this.timeWindowMs - (now - oldest);
      console.log(`⏳ RateLimiter: Waiting ${(waitTime/1000).toFixed(1)}s...`);
      await new Promise(resolve => setTimeout(resolve, waitTime + 100));
    }
    
    this.requests.push(Date.now());
  }
}

// ===== FEATURE 6: Progress Tracker =====
export class ProgressTracker {
  constructor(total) {
    this.total = total;
    this.done = 0;
    this.startTime = Date.now();
  }

  update(done) {
    this.done = done;
    const pct = (this.done / this.total * 100).toFixed(1);
    const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(0);
    console.log(`📊 Progress: ${this.done}/${this.total} (${pct}%) - ${elapsed}s`);
    return { done: this.done, total: this.total, pct, elapsed };
  }

  getStats() {
    const pct = (this.done / this.total * 100).toFixed(1);
    const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(0);
    return { done: this.done, total: this.total, pct, elapsed };
  }
}

export default {
  MemoryGuard,
  Watchdog,
  BatchWriter,
  ProxyManager,
  RateLimiter,
  ProgressTracker
};
