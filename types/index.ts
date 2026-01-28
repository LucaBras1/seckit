// SSH Key Types
export type SSHKeyType = 'rsa-2048' | 'rsa-4096' | 'ed25519';

export interface SSHKeyPair {
  id: string;
  name: string;
  type: SSHKeyType;
  publicKey: string;
  privateKey: string;
  fingerprint: string;
  fingerprintSHA256: string;
  createdAt: string;
  comment?: string;
}

export interface SSHKeyMetadata {
  id: string;
  name: string;
  type: SSHKeyType;
  fingerprint: string;
  fingerprintSHA256: string;
  createdAt: string;
  comment?: string;
}

// Password Analysis Types
export type PasswordStrength = 'very-weak' | 'weak' | 'medium' | 'strong' | 'very-strong';

export interface PasswordAnalysis {
  strength: PasswordStrength;
  score: number; // 0-100
  entropy: number;
  estimatedCrackTime: string;
  length: number;
  hasLowercase: boolean;
  hasUppercase: boolean;
  hasNumbers: boolean;
  hasSymbols: boolean;
  hasRepeatingChars: boolean;
  hasSequentialChars: boolean;
  hasCommonPatterns: boolean;
  suggestions: string[];
}

export interface HIBPResult {
  isCompromised: boolean;
  occurrences: number;
  checked: boolean;
  error?: string;
}

// Password Generator Options
export interface PasswordGeneratorOptions {
  length: number;
  includeLowercase: boolean;
  includeUppercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeAmbiguous: boolean;
  excludeSimilar: boolean;
  customSymbols?: string;
}

// Storage Types
export interface StoredKeyReference {
  id: string;
  name: string;
  type: SSHKeyType;
  fingerprintSHA256: string;
  createdAt: string;
  comment?: string;
  // Note: Private keys are stored encrypted or not at all based on user preference
  hasStoredPrivateKey: boolean;
}

// Theme
export type Theme = 'light' | 'dark' | 'system';
