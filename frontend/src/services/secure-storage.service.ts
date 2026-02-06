/**
 * Secure Storage Service
 * Encrypts sensitive data before storing in localStorage
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 3: Defense in depth (encrypt sensitive data)
 * - Rule 9: TypeScript strict (no 'any')
 */

/**
 * Secure Storage Class
 * Provides encryption/decryption for sensitive data storage
 */
class SecureStorage {
  private static key: CryptoKey | null = null;
  private static readonly SALT = 'immigration-app-salt-2024';
  private static readonly ITERATIONS = 100000;
  
  /**
   * Initialize encryption key from user session
   */
  static async initialize(): Promise<void> {
    try {
      // Get session identifier (fallback to default if not available)
      const sessionId = sessionStorage.getItem('session_id') || 
                       localStorage.getItem('user_id') || 
                       'default-session-key';
      
      // Import key material
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(sessionId),
        { name: 'PBKDF2' },
        false,
        ['deriveBits', 'deriveKey']
      );
      
      // Derive encryption key
      this.key = await crypto.subtle.deriveKey(
        {
          name: 'PBKDF2',
          salt: new TextEncoder().encode(this.SALT),
          iterations: this.ITERATIONS,
          hash: 'SHA-256'
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
      );
    } catch (error) {
      console.error('Failed to initialize secure storage:', error);
      throw new Error('Secure storage initialization failed');
    }
  }
  
  /**
   * Encrypt and store sensitive data
   * @param key - Storage key
   * @param value - Value to encrypt and store
   */
  static async setItem(key: string, value: string): Promise<void> {
    if (!this.key) {
      await this.initialize();
    }
    
    try {
      // Generate random IV
      const iv = crypto.getRandomValues(new Uint8Array(12));
      
      // Encrypt the data
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        this.key!,
        new TextEncoder().encode(value)
      );
      
      // Combine IV and encrypted data
      const combined = new Uint8Array(iv.length + encrypted.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(encrypted), iv.length);
      
      // Store as base64
      const base64Data = btoa(String.fromCharCode.apply(null, Array.from(combined)));
      localStorage.setItem(`secure_${key}`, base64Data);
    } catch (error) {
      console.error('Failed to encrypt data:', error);
      throw new Error('Encryption failed');
    }
  }
  
  /**
   * Retrieve and decrypt sensitive data
   * @param key - Storage key
   * @returns Decrypted value or null if not found
   */
  static async getItem(key: string): Promise<string | null> {
    if (!this.key) {
      await this.initialize();
    }
    
    try {
      const stored = localStorage.getItem(`secure_${key}`);
      if (!stored) {
        return null;
      }
      
      // Decode base64
      const combined = Uint8Array.from(atob(stored), c => c.charCodeAt(0));
      
      // Extract IV and encrypted data
      const iv = combined.slice(0, 12);
      const encrypted = combined.slice(12);
      
      // Decrypt
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        this.key!,
        encrypted
      );
      
      return new TextDecoder().decode(decrypted);
    } catch (error) {
      console.error('Failed to decrypt data:', error);
      return null;
    }
  }
  
  /**
   * Remove encrypted data
   * @param key - Storage key
   */
  static removeItem(key: string): void {
    localStorage.removeItem(`secure_${key}`);
  }
  
  /**
   * Check if encrypted data exists
   * @param key - Storage key
   * @returns true if data exists
   */
  static hasItem(key: string): boolean {
    return localStorage.getItem(`secure_${key}`) !== null;
  }
  
  /**
   * Clear all encrypted data
   */
  static clear(): void {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('secure_')) {
        localStorage.removeItem(key);
      }
    });
  }
  
  /**
   * Get all encrypted keys
   * @returns Array of encrypted storage keys
   */
  static getEncryptedKeys(): string[] {
    const keys = Object.keys(localStorage);
    return keys
      .filter(key => key.startsWith('secure_'))
      .map(key => key.replace('secure_', ''));
  }
}

/**
 * Storage Manager Class
 * Manages both regular and secure storage with quota handling
 */
class StorageManager {
  /**
   * Set item with quota management
   * @param key - Storage key
   * @param value - Value to store
   * @param secure - Whether to encrypt the data
   * @returns true if successful, false if quota exceeded
   */
  static async setItem(key: string, value: string, secure: boolean = false): Promise<boolean> {
    try {
      if (secure) {
        await SecureStorage.setItem(key, value);
      } else {
        localStorage.setItem(key, value);
      }
      return true;
    } catch (error) {
      if (error instanceof DOMException && (
        error.name === 'QuotaExceededError' ||
        error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
      )) {
        // Try to clean up old data
        this.cleanupStorage();
        
        // Try again
        try {
          if (secure) {
            await SecureStorage.setItem(key, value);
          } else {
            localStorage.setItem(key, value);
          }
          return true;
        } catch {
          return false;
        }
      }
      return false;
    }
  }
  
  /**
   * Get item from storage
   * @param key - Storage key
   * @param secure - Whether the data is encrypted
   * @returns Stored value or null
   */
  static async getItem(key: string, secure: boolean = false): Promise<string | null> {
    try {
      if (secure) {
        return await SecureStorage.getItem(key);
      } else {
        return localStorage.getItem(key);
      }
    } catch (error) {
      console.error('Failed to get item from storage:', error);
      return null;
    }
  }
  
  /**
   * Remove item from storage
   * @param key - Storage key
   * @param secure - Whether the data is encrypted
   */
  static removeItem(key: string, secure: boolean = false): void {
    if (secure) {
      SecureStorage.removeItem(key);
    } else {
      localStorage.removeItem(key);
    }
  }
  
  /**
   * Clean up old/unnecessary data to free space
   */
  static cleanupStorage(): void {
    // Remove expired session data
    const lastActivity = localStorage.getItem('last_activity');
    if (lastActivity) {
      const age = Date.now() - parseInt(lastActivity);
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours
      
      if (age > maxAge) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('last_activity');
      }
    }
    
    // Remove old error logs (keep only last 10)
    const errorKeys = Object.keys(localStorage).filter(key => key.startsWith('error_log_'));
    if (errorKeys.length > 10) {
      errorKeys
        .sort()
        .slice(0, errorKeys.length - 10)
        .forEach(key => localStorage.removeItem(key));
    }
    
    // Remove old cache data
    const cacheKeys = Object.keys(localStorage).filter(key => key.startsWith('cache_'));
    cacheKeys.forEach(key => {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (parsed.timestamp && Date.now() - parsed.timestamp > 60 * 60 * 1000) { // 1 hour
            localStorage.removeItem(key);
          }
        } catch {
          localStorage.removeItem(key);
        }
      }
    });
  }
  
  /**
   * Get available storage space estimate
   * @returns Available space in bytes (rough estimate)
   */
  static getAvailableSpace(): number {
    let total = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    // Most browsers: 5MB limit (5 * 1024 * 1024 bytes)
    return (5 * 1024 * 1024) - total;
  }
  
  /**
   * Check if storage is near quota limit
   * @returns true if storage is > 80% full
   */
  static isNearQuota(): boolean {
    const available = this.getAvailableSpace();
    const total = 5 * 1024 * 1024; // 5MB
    return available < (total * 0.2); // Less than 20% available
  }
}

export { SecureStorage, StorageManager };
