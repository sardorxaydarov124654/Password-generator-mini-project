/**
 * generator.js
 * Handles secure random number generation using the Web Crypto API, 
 * avoiding modulo bias and calculating password strength.
 */

const PasswordGenerator = (() => {
  const CHAR_SETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*'
  };

  /**
   * Securely picks a random index from 0 to max-1 without modulo bias using crypto.getRandomValues().
   */
  function secureRandomInt(max) {
    const range = 4294967296; // 2^32
    const limit = range - (range % max);
    const array = new Uint32Array(1);

    let val;
    do {
      window.crypto.getRandomValues(array);
      val = array[0];
    } while (val >= limit);

    return val % max;
  }

  /**
   * Generates a cryptographically secure random password.
   */
  function generate({ length = 16, uppercase = true, lowercase = true, numbers = true, symbols = true } = {}) {
    let activeChars = '';
    const guaranteedChars = [];

    if (uppercase) {
      activeChars += CHAR_SETS.uppercase;
      guaranteedChars.push(CHAR_SETS.uppercase[secureRandomInt(CHAR_SETS.uppercase.length)]);
    }
    if (lowercase) {
      activeChars += CHAR_SETS.lowercase;
      guaranteedChars.push(CHAR_SETS.lowercase[secureRandomInt(CHAR_SETS.lowercase.length)]);
    }
    if (numbers) {
      activeChars += CHAR_SETS.numbers;
      guaranteedChars.push(CHAR_SETS.numbers[secureRandomInt(CHAR_SETS.numbers.length)]);
    }
    if (symbols) {
      activeChars += CHAR_SETS.symbols;
      guaranteedChars.push(CHAR_SETS.symbols[secureRandomInt(CHAR_SETS.symbols.length)]);
    }

    if (activeChars.length === 0) {
      throw new Error('At least one character type must be selected.');
    }

    // Fill the rest of the password length with secure random characters
    const passwordArray = [...guaranteedChars];
    while (passwordArray.length < length) {
      const randomIndex = secureRandomInt(activeChars.length);
      passwordArray.push(activeChars[randomIndex]);
    }

    // Shuffle the array securely so guaranteed characters aren't always at the front
    for (let i = passwordArray.length - 1; i > 0; i--) {
      const j = secureRandomInt(i + 1);
      [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
    }

    return passwordArray.join('');
  }

  /**
   * Calculates password strength based on length and character diversity.
   */
  function calculateStrength(password, options) {
    if (!password || password.length === 0) return { label: '-', score: 0, color: 'transparent' };

    let score = 0;
    const len = password.length;

    // Length contribution
    if (len >= 12) score += 2;
    else if (len >= 8) score += 1;

    // Variety contribution
    let varietyCount = 0;
    if (/[A-Z]/.test(password)) varietyCount++;
    if (/[a-z]/.test(password)) varietyCount++;
    if (/[0-9]/.test(password)) varietyCount++;
    if (/[^A-Za-z0-9]/.test(password)) varietyCount++;

    score += varietyCount;

    if (score <= 2) {
      return { label: 'Weak', score: 33, color: 'var(--strength-weak)' };
    } else if (score <= 4) {
      return { label: 'Medium', score: 66, color: 'var(--strength-medium)' };
    } else {
      return { label: 'Strong', score: 100, color: 'var(--strength-strong)' };
    }
  }

  return {
    generate,
    calculateStrength
  };
})();