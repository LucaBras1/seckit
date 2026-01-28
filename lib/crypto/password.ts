/**
 * Password Analysis and Generation
 */

import type { PasswordAnalysis, PasswordStrength, PasswordGeneratorOptions, HIBPResult } from '@/types';
import {
  CHAR_SETS,
  STRENGTH_THRESHOLDS,
  COMMON_PATTERNS,
  CRACK_SPEEDS,
  HIBP_API_URL,
  DEFAULT_PASSWORD_OPTIONS,
} from '@/lib/constants';
import { sha256, arrayBufferToHex } from './utils';

/**
 * Analyze password strength
 */
export function analyzePassword(password: string): PasswordAnalysis {
  const length = password.length;

  // Character type checks
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSymbols = /[^a-zA-Z0-9]/.test(password);

  // Pattern checks
  const hasRepeatingChars = /(.)\1{2,}/.test(password);
  const hasSequentialChars = hasSequential(password);
  const hasCommonPatterns = COMMON_PATTERNS.some(pattern => pattern.test(password));

  // Calculate entropy
  const entropy = calculateEntropy(password);

  // Determine strength
  const strength = determineStrength(entropy, {
    hasRepeatingChars,
    hasSequentialChars,
    hasCommonPatterns,
    length,
  });

  // Calculate score (0-100)
  const score = calculateScore(entropy, strength, {
    hasRepeatingChars,
    hasSequentialChars,
    hasCommonPatterns,
  });

  // Estimate crack time
  const estimatedCrackTime = estimateCrackTime(entropy);

  // Generate suggestions
  const suggestions = generateSuggestions({
    length,
    hasLowercase,
    hasUppercase,
    hasNumbers,
    hasSymbols,
    hasRepeatingChars,
    hasSequentialChars,
    hasCommonPatterns,
    entropy,
  });

  return {
    strength,
    score,
    entropy,
    estimatedCrackTime,
    length,
    hasLowercase,
    hasUppercase,
    hasNumbers,
    hasSymbols,
    hasRepeatingChars,
    hasSequentialChars,
    hasCommonPatterns,
    suggestions,
  };
}

/**
 * Calculate Shannon entropy of password
 */
function calculateEntropy(password: string): number {
  if (password.length === 0) return 0;

  // Calculate pool size based on character types used
  let poolSize = 0;

  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32; // Common symbols

  if (poolSize === 0) return 0;

  // Entropy = log2(poolSize^length) = length * log2(poolSize)
  const entropy = password.length * Math.log2(poolSize);

  // Apply penalty for patterns
  let penalty = 0;

  // Penalty for repeating characters
  const repeats = password.match(/(.)\1+/g);
  if (repeats) {
    penalty += repeats.reduce((sum, match) => sum + (match.length - 1) * 2, 0);
  }

  // Penalty for sequential characters
  if (hasSequential(password)) {
    penalty += 5;
  }

  // Penalty for common patterns
  if (COMMON_PATTERNS.some(pattern => pattern.test(password))) {
    penalty += 15;
  }

  return Math.max(0, entropy - penalty);
}

/**
 * Check for sequential characters
 */
function hasSequential(password: string): boolean {
  const lower = password.toLowerCase();

  for (let i = 0; i < lower.length - 2; i++) {
    const c1 = lower.charCodeAt(i);
    const c2 = lower.charCodeAt(i + 1);
    const c3 = lower.charCodeAt(i + 2);

    // Check for ascending or descending sequence
    if ((c2 === c1 + 1 && c3 === c2 + 1) || (c2 === c1 - 1 && c3 === c2 - 1)) {
      return true;
    }
  }

  // Check for keyboard patterns
  const keyboardPatterns = ['qwerty', 'asdf', 'zxcv', 'qazwsx', '!@#$%'];
  return keyboardPatterns.some(pattern => lower.includes(pattern));
}

/**
 * Determine password strength category
 */
function determineStrength(
  entropy: number,
  factors: {
    hasRepeatingChars: boolean;
    hasSequentialChars: boolean;
    hasCommonPatterns: boolean;
    length: number;
  }
): PasswordStrength {
  // Immediate disqualifiers for very weak
  if (factors.length < 4) return 'very-weak';
  if (factors.hasCommonPatterns) return 'very-weak';

  // Entropy-based classification with adjustments
  let adjustedEntropy = entropy;

  if (factors.hasRepeatingChars) adjustedEntropy -= 5;
  if (factors.hasSequentialChars) adjustedEntropy -= 5;

  if (adjustedEntropy < STRENGTH_THRESHOLDS.veryWeak) return 'very-weak';
  if (adjustedEntropy < STRENGTH_THRESHOLDS.weak) return 'weak';
  if (adjustedEntropy < STRENGTH_THRESHOLDS.medium) return 'medium';
  if (adjustedEntropy < STRENGTH_THRESHOLDS.strong) return 'strong';
  return 'very-strong';
}

/**
 * Calculate overall score (0-100)
 */
function calculateScore(
  entropy: number,
  strength: PasswordStrength,
  factors: {
    hasRepeatingChars: boolean;
    hasSequentialChars: boolean;
    hasCommonPatterns: boolean;
  }
): number {
  // Base score from entropy (max 80 points)
  const entropyScore = Math.min(80, entropy);

  // Bonus/penalty points
  let modifier = 0;

  // Penalties
  if (factors.hasRepeatingChars) modifier -= 5;
  if (factors.hasSequentialChars) modifier -= 5;
  if (factors.hasCommonPatterns) modifier -= 20;

  // Bonus for strength
  switch (strength) {
    case 'very-strong':
      modifier += 20;
      break;
    case 'strong':
      modifier += 10;
      break;
    case 'medium':
      modifier += 5;
      break;
  }

  return Math.max(0, Math.min(100, entropyScore + modifier));
}

/**
 * Estimate time to crack password
 */
function estimateCrackTime(entropy: number): string {
  if (entropy === 0) return 'Instant';

  // Calculate combinations
  const combinations = Math.pow(2, entropy);

  // Use offline fast attack speed (worst case for defender)
  const attackSpeed = CRACK_SPEEDS.offlineFast;

  // Average time = combinations / (2 * speed) - on average, found at 50%
  const secondsToCrack = combinations / (2 * attackSpeed);

  return formatDuration(secondsToCrack);
}

/**
 * Format duration in human-readable form
 */
function formatDuration(seconds: number): string {
  if (seconds < 1) return 'Less than a second';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;

  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} minutes`;

  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} hours`;

  const days = hours / 24;
  if (days < 30) return `${Math.round(days)} days`;

  const months = days / 30;
  if (months < 12) return `${Math.round(months)} months`;

  const years = months / 12;
  if (years < 100) return `${Math.round(years)} years`;

  if (years < 1000) return `${Math.round(years)} years`;

  if (years < 1e6) return `${(years / 1000).toFixed(1)} thousand years`;

  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`;

  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`;

  return 'Centuries';
}

/**
 * Generate improvement suggestions
 */
function generateSuggestions(factors: {
  length: number;
  hasLowercase: boolean;
  hasUppercase: boolean;
  hasNumbers: boolean;
  hasSymbols: boolean;
  hasRepeatingChars: boolean;
  hasSequentialChars: boolean;
  hasCommonPatterns: boolean;
  entropy: number;
}): string[] {
  const suggestions: string[] = [];

  if (factors.length < 12) {
    suggestions.push('Use at least 12 characters for better security');
  }

  if (!factors.hasLowercase) {
    suggestions.push('Add lowercase letters (a-z)');
  }

  if (!factors.hasUppercase) {
    suggestions.push('Add uppercase letters (A-Z)');
  }

  if (!factors.hasNumbers) {
    suggestions.push('Add numbers (0-9)');
  }

  if (!factors.hasSymbols) {
    suggestions.push('Add special characters (!@#$%^&*)');
  }

  if (factors.hasRepeatingChars) {
    suggestions.push('Avoid repeating characters (e.g., "aaa")');
  }

  if (factors.hasSequentialChars) {
    suggestions.push('Avoid sequential characters (e.g., "abc", "123")');
  }

  if (factors.hasCommonPatterns) {
    suggestions.push('Avoid common words and patterns');
  }

  if (factors.entropy < 60 && suggestions.length === 0) {
    suggestions.push('Consider using a passphrase or longer password');
  }

  return suggestions;
}

/**
 * Generate a secure password
 */
export function generatePassword(options: Partial<PasswordGeneratorOptions> = {}): string {
  const opts = { ...DEFAULT_PASSWORD_OPTIONS, ...options };

  // Build character pool
  let pool = '';

  if (opts.includeLowercase) {
    pool += opts.excludeSimilar
      ? CHAR_SETS.lowercase.replace(/[iloO]/g, '')
      : CHAR_SETS.lowercase;
  }

  if (opts.includeUppercase) {
    pool += opts.excludeSimilar
      ? CHAR_SETS.uppercase.replace(/[ILO]/g, '')
      : CHAR_SETS.uppercase;
  }

  if (opts.includeNumbers) {
    pool += opts.excludeSimilar
      ? CHAR_SETS.numbers.replace(/[01]/g, '')
      : CHAR_SETS.numbers;
  }

  if (opts.includeSymbols) {
    const symbols = opts.customSymbols ?? CHAR_SETS.symbols;
    pool += opts.excludeAmbiguous
      ? symbols.replace(new RegExp(`[${escapeRegex(CHAR_SETS.ambiguous)}]`, 'g'), '')
      : symbols;
  }

  if (pool.length === 0) {
    // Fallback to lowercase if nothing selected
    pool = CHAR_SETS.lowercase;
  }

  // Generate password using crypto.getRandomValues
  const length = Math.max(8, Math.min(128, opts.length));
  const password = new Array(length);
  const randomValues = new Uint32Array(length);
  crypto.getRandomValues(randomValues);

  for (let i = 0; i < length; i++) {
    password[i] = pool[randomValues[i] % pool.length];
  }

  // Ensure at least one character from each selected category
  let result = password.join('');
  result = ensureCharacterTypes(result, opts, pool);

  return result;
}

/**
 * Ensure password has at least one character from each selected category
 */
function ensureCharacterTypes(
  password: string,
  opts: PasswordGeneratorOptions,
  pool: string
): string {
  const chars = password.split('');
  const positions = new Set<number>();

  const checks = [
    { include: opts.includeLowercase, charset: CHAR_SETS.lowercase, test: /[a-z]/ },
    { include: opts.includeUppercase, charset: CHAR_SETS.uppercase, test: /[A-Z]/ },
    { include: opts.includeNumbers, charset: CHAR_SETS.numbers, test: /[0-9]/ },
    { include: opts.includeSymbols, charset: opts.customSymbols ?? CHAR_SETS.symbols, test: /[^a-zA-Z0-9]/ },
  ];

  for (const check of checks) {
    if (check.include && !check.test.test(password)) {
      // Find a position that hasn't been modified
      let pos: number;
      do {
        const randomBytes = new Uint32Array(1);
        crypto.getRandomValues(randomBytes);
        pos = randomBytes[0] % chars.length;
      } while (positions.has(pos));

      positions.add(pos);

      // Replace with random char from required charset
      const randomBytes = new Uint32Array(1);
      crypto.getRandomValues(randomBytes);
      chars[pos] = check.charset[randomBytes[0] % check.charset.length];
    }
  }

  return chars.join('');
}

/**
 * Check password against Have I Been Pwned API
 * Uses k-Anonymity model - only first 5 chars of SHA-1 hash are sent
 */
export async function checkHIBP(password: string): Promise<HIBPResult> {
  try {
    // Calculate SHA-1 hash (HIBP uses SHA-1)
    const hashBuffer = await crypto.subtle.digest(
      'SHA-1',
      new TextEncoder().encode(password)
    );
    const hashHex = arrayBufferToHex(hashBuffer).toUpperCase();

    // Split hash: first 5 chars for API, rest for local comparison
    const prefix = hashHex.slice(0, 5);
    const suffix = hashHex.slice(5);

    // Query HIBP API with prefix only (k-Anonymity)
    const response = await fetch(`${HIBP_API_URL}${prefix}`, {
      headers: {
        'Add-Padding': 'true', // Request padding to prevent timing attacks
      },
    });

    if (!response.ok) {
      throw new Error(`HIBP API error: ${response.status}`);
    }

    const text = await response.text();

    // Parse response - format is "SUFFIX:COUNT" per line
    const lines = text.split('\n');
    for (const line of lines) {
      const [hashSuffix, count] = line.split(':');
      if (hashSuffix.trim() === suffix) {
        return {
          isCompromised: true,
          occurrences: parseInt(count.trim(), 10),
          checked: true,
        };
      }
    }

    return {
      isCompromised: false,
      occurrences: 0,
      checked: true,
    };
  } catch (error) {
    return {
      isCompromised: false,
      occurrences: 0,
      checked: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Escape special regex characters
 */
function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Get strength color for UI
 */
export function getStrengthColor(strength: PasswordStrength): string {
  switch (strength) {
    case 'very-weak':
      return 'bg-red-500';
    case 'weak':
      return 'bg-orange-500';
    case 'medium':
      return 'bg-yellow-500';
    case 'strong':
      return 'bg-lime-500';
    case 'very-strong':
      return 'bg-green-500';
    default:
      return 'bg-gray-500';
  }
}

/**
 * Get strength label for UI
 */
export function getStrengthLabel(strength: PasswordStrength): string {
  switch (strength) {
    case 'very-weak':
      return 'Very Weak';
    case 'weak':
      return 'Weak';
    case 'medium':
      return 'Medium';
    case 'strong':
      return 'Strong';
    case 'very-strong':
      return 'Very Strong';
    default:
      return 'Unknown';
  }
}
