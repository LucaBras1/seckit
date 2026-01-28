import type { SSHKeyType, PasswordGeneratorOptions } from '@/types';

export const APP_NAME = 'SecKit';
export const APP_DESCRIPTION = 'White Hat Security Toolkit for IT Professionals';
export const APP_VERSION = '1.0.0';

// SSH Key Constants
export const SSH_KEY_TYPES: { value: SSHKeyType; label: string; description: string }[] = [
  {
    value: 'ed25519',
    label: 'Ed25519',
    description: 'Modern, fast, and secure. Recommended for most use cases.',
  },
  {
    value: 'rsa-4096',
    label: 'RSA 4096-bit',
    description: 'Strong RSA key. Compatible with older systems.',
  },
  {
    value: 'rsa-2048',
    label: 'RSA 2048-bit',
    description: 'Standard RSA key. Minimum recommended size.',
  },
];

// Password Constants
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const PASSWORD_DEFAULT_LENGTH = 16;

export const DEFAULT_PASSWORD_OPTIONS: PasswordGeneratorOptions = {
  length: PASSWORD_DEFAULT_LENGTH,
  includeLowercase: true,
  includeUppercase: true,
  includeNumbers: true,
  includeSymbols: true,
  excludeAmbiguous: false,
  excludeSimilar: false,
};

// Character sets for password generation
export const CHAR_SETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  ambiguous: '{}[]()/\\\'"`~,;:.<>',
  similar: 'iIlL1oO0',
} as const;

// Password strength thresholds (based on entropy bits)
export const STRENGTH_THRESHOLDS = {
  veryWeak: 28,   // < 28 bits
  weak: 36,       // 28-36 bits
  medium: 60,     // 36-60 bits
  strong: 80,     // 60-80 bits
  veryStrong: 80, // > 80 bits
} as const;

// Common password patterns to detect
export const COMMON_PATTERNS = [
  /^123+$/i,
  /^abc+$/i,
  /^qwerty/i,
  /^password/i,
  /^admin/i,
  /^letmein/i,
  /^welcome/i,
  /^monkey/i,
  /^dragon/i,
  /^master/i,
  /^(.)\1{2,}/,  // Repeating characters (3+)
  /^(?:01234|12345|23456|34567|45678|56789|67890)/,
  /^(?:abcde|bcdef|cdefg|defgh|efghi|fghij)/i,
];

// HIBP API
export const HIBP_API_URL = 'https://api.pwnedpasswords.com/range/';

// Local Storage Keys
export const STORAGE_KEYS = {
  theme: 'seckit-theme',
  sshKeys: 'seckit-ssh-keys',
  passwordHistory: 'seckit-password-history',
  preferences: 'seckit-preferences',
} as const;

// Navigation Links
export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/ssh-keys', label: 'SSH Keys' },
  { href: '/password', label: 'Password' },
] as const;

// Crack time estimates (operations per second for different attack types)
export const CRACK_SPEEDS = {
  onlineThrottled: 100,           // Online attack with rate limiting
  onlineUnthrottled: 10_000,      // Online attack without rate limiting
  offlineSlow: 10_000_000,        // Offline attack (bcrypt, etc.)
  offlineFast: 100_000_000_000,   // Offline attack (MD5, SHA1)
} as const;
