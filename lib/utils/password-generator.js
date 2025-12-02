import crypto from 'crypto';

/**
 * Generate a secure random password
 * @param {Object} options - Password generation options
 * @returns {string} - Generated password
 */
export function generatePassword(options = {}) {
    const {
        length = 16,
        includeUppercase = true,
        includeLowercase = true,
        includeNumbers = true,
        includeSymbols = true,
    } = options;

    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let charset = '';
    let password = '';

    // Build charset based on options
    if (includeUppercase) charset += uppercase;
    if (includeLowercase) charset += lowercase;
    if (includeNumbers) charset += numbers;
    if (includeSymbols) charset += symbols;

    if (charset.length === 0) {
        throw new Error('At least one character type must be selected');
    }

    // Ensure at least one character from each selected type
    if (includeUppercase) password += uppercase[crypto.randomInt(0, uppercase.length)];
    if (includeLowercase) password += lowercase[crypto.randomInt(0, lowercase.length)];
    if (includeNumbers) password += numbers[crypto.randomInt(0, numbers.length)];
    if (includeSymbols) password += symbols[crypto.randomInt(0, symbols.length)];

    // Fill the rest randomly
    for (let i = password.length; i < length; i++) {
        password += charset[crypto.randomInt(0, charset.length)];
    }

    // Shuffle the password
    password = password
        .split('')
        .sort(() => crypto.randomInt(-1, 2))
        .join('');

    return password;
}

/**
 * Calculate password strength score
 * @param {string} password - Password to evaluate
 * @returns {Object} - Strength score and feedback
 */
export function calculatePasswordStrength(password) {
    let score = 0;
    const feedback = [];

    if (!password) {
        return { score: 0, strength: 'none', feedback: ['Password is required'] };
    }

    // Length check
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;

    // Character variety
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    // Feedback
    if (password.length < 8) feedback.push('Use at least 8 characters');
    if (!/[a-z]/.test(password)) feedback.push('Add lowercase letters');
    if (!/[A-Z]/.test(password)) feedback.push('Add uppercase letters');
    if (!/[0-9]/.test(password)) feedback.push('Add numbers');
    if (!/[^A-Za-z0-9]/.test(password)) feedback.push('Add symbols');

    // Determine strength level
    let strength = 'weak';
    if (score >= 6) strength = 'strong';
    else if (score >= 4) strength = 'medium';

    return { score, strength, feedback };
}
