import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;
const ALGORITHM = 'aes-256-gcm';

if (!ENCRYPTION_KEY) {
    throw new Error('Please define the ENCRYPTION_KEY environment variable inside .env.local');
}

// Ensure the key is 32 bytes for AES-256
const key = Buffer.from(ENCRYPTION_KEY, 'hex');

if (key.length !== 32) {
    throw new Error('ENCRYPTION_KEY must be a 32-byte hex string (64 hex characters)');
}

/**
 * Encrypt a text string using AES-256-GCM
 * @param {string} text - Plain text to encrypt
 * @returns {Object} - Object containing encrypted text and initialization vector
 */
export function encrypt(text) {
    try {
        // Generate a random initialization vector
        const iv = crypto.randomBytes(16);

        // Create cipher
        const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

        // Encrypt the text
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');

        // Get auth tag
        const authTag = cipher.getAuthTag();

        return {
            encrypted: encrypted + authTag.toString('hex'),
            iv: iv.toString('hex'),
        };
    } catch (error) {
        console.error('Encryption error:', error);
        throw new Error('Failed to encrypt data');
    }
}

/**
 * Decrypt an encrypted string using AES-256-GCM
 * @param {string} encryptedData - Encrypted text (includes auth tag)
 * @param {string} ivHex - Initialization vector in hex format
 * @returns {string} - Decrypted plain text
 */
export function decrypt(encryptedData, ivHex) {
    try {
        // Convert IV from hex
        const iv = Buffer.from(ivHex, 'hex');

        // Extract auth tag (last 32 hex chars = 16 bytes)
        const authTag = Buffer.from(encryptedData.slice(-32), 'hex');
        const encrypted = encryptedData.slice(0, -32);

        // Create decipher
        const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
        decipher.setAuthTag(authTag);

        // Decrypt the text
        let decrypted = decipher.update(encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');

        return decrypted;
    } catch (error) {
        console.error('Decryption error:', error);
        throw new Error('Failed to decrypt data');
    }
}
