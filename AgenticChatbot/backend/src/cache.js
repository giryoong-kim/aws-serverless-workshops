/**
 * Cache Module
 * Simple in-memory cache for query responses
 */

class Cache {
  constructor() {
    this.store = new Map();
    this.expirations = new Map();

    // Clean up expired entries periodically
    setInterval(() => this.cleanup(), 60 * 1000); // Every minute
  }

  /**
   * Set a value in cache with TTL
   */
  async set(key, value, ttl = 3600) {
    const expiresAt = Date.now() + (ttl * 1000);
    
    this.store.set(key, value);
    this.expirations.set(key, expiresAt);

    console.log(`Cache set: ${key} (expires in ${ttl}s)`);
    return true;
  }

  /**
   * Get a value from cache
   */
  async get(key) {
    if (!this.store.has(key)) {
      return null;
    }

    const expiresAt = this.expirations.get(key);
    
    if (expiresAt && Date.now() > expiresAt) {
      // Entry has expired
      this.store.delete(key);
      this.expirations.delete(key);
      console.log(`Cache expired: ${key}`);
      return null;
    }

    console.log(`Cache hit: ${key}`);
    return this.store.get(key);
  }

  /**
   * Delete a value from cache
   */
  async delete(key) {
    this.store.delete(key);
    this.expirations.delete(key);
    console.log(`Cache deleted: ${key}`);
    return true;
  }

  /**
   * Clear all cache entries
   */
  async clear() {
    const count = this.store.size;
    this.store.clear();
    this.expirations.clear();
    console.log(`Cache cleared: ${count} entries removed`);
    return true;
  }

  /**
   * Check if key exists in cache
   */
  async has(key) {
    if (!this.store.has(key)) {
      return false;
    }

    const expiresAt = this.expirations.get(key);
    
    if (expiresAt && Date.now() > expiresAt) {
      this.store.delete(key);
      this.expirations.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Clean up expired entries
   */
  cleanup() {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [key, expiresAt] of this.expirations.entries()) {
      if (now > expiresAt) {
        this.store.delete(key);
        this.expirations.delete(key);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      console.log(`Cache cleanup: ${cleanedCount} expired entries removed`);
    }
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      size: this.store.size,
      entries: this.store.size,
      keys: Array.from(this.store.keys()),
    };
  }
}

module.exports = new Cache();
