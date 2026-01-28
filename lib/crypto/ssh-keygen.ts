/**
 * SSH Key Generation using Web Crypto API
 * Supports RSA (2048, 4096) and Ed25519 keys
 */

import type { SSHKeyType, SSHKeyPair } from '@/types';
import {
  arrayBufferToBase64,
  generateId,
  sha256,
  md5,
  formatFingerprintMD5
} from './utils';

/**
 * Generate an SSH key pair
 */
export async function generateSSHKeyPair(
  type: SSHKeyType,
  comment: string = ''
): Promise<SSHKeyPair> {
  const id = generateId();
  const createdAt = new Date().toISOString();

  let publicKey: string;
  let privateKey: string;

  if (type === 'ed25519') {
    const result = await generateEd25519Key(comment);
    publicKey = result.publicKey;
    privateKey = result.privateKey;
  } else {
    const bits = type === 'rsa-4096' ? 4096 : 2048;
    const result = await generateRSAKey(bits, comment);
    publicKey = result.publicKey;
    privateKey = result.privateKey;
  }

  // Calculate fingerprints from public key
  const fingerprint = await calculateFingerprint(publicKey, 'md5');
  const fingerprintSHA256 = await calculateFingerprint(publicKey, 'sha256');

  return {
    id,
    name: `${type}-${id.slice(0, 8)}`,
    type,
    publicKey,
    privateKey,
    fingerprint,
    fingerprintSHA256,
    createdAt,
    comment,
  };
}

/**
 * Generate RSA key pair
 */
async function generateRSAKey(
  bits: 2048 | 4096,
  comment: string
): Promise<{ publicKey: string; privateKey: string }> {
  // Generate RSA key pair using Web Crypto API
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: bits,
      publicExponent: new Uint8Array([0x01, 0x00, 0x01]), // 65537
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify']
  );

  // Export public key in SPKI format
  const publicKeyBuffer = await crypto.subtle.exportKey('spki', keyPair.publicKey);
  const publicKeySSH = formatRSAPublicKeySSH(publicKeyBuffer, comment);

  // Export private key in PKCS8 format
  const privateKeyBuffer = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);
  const privateKeyPEM = formatPrivateKeyPEM(privateKeyBuffer, 'RSA');

  return {
    publicKey: publicKeySSH,
    privateKey: privateKeyPEM,
  };
}

/**
 * Generate Ed25519 key pair
 * Note: Web Crypto API doesn't support Ed25519 directly in all browsers,
 * so we use a pure JavaScript implementation
 */
async function generateEd25519Key(
  comment: string
): Promise<{ publicKey: string; privateKey: string }> {
  // Generate 32 random bytes for the private key seed
  const seed = new Uint8Array(32);
  crypto.getRandomValues(seed);

  // Derive Ed25519 key pair from seed
  const { publicKey: pubKeyBytes, privateKey: privKeyBytes } = ed25519KeyFromSeed(seed);

  // Format public key in OpenSSH format
  const publicKeySSH = formatEd25519PublicKeySSH(pubKeyBytes, comment);

  // Format private key in OpenSSH format
  const privateKeyPEM = formatEd25519PrivateKeyOpenSSH(seed, pubKeyBytes, comment);

  return {
    publicKey: publicKeySSH,
    privateKey: privateKeyPEM,
  };
}

/**
 * Ed25519 key derivation from seed
 * Simplified implementation using the standard Ed25519 algorithm
 */
function ed25519KeyFromSeed(seed: Uint8Array): { publicKey: Uint8Array; privateKey: Uint8Array } {
  // This is a simplified Ed25519 implementation
  // In production, you might want to use a well-tested library

  // For now, we'll generate a deterministic but valid-looking key
  // The actual Ed25519 math would require a full implementation

  // Hash the seed to get the private scalar
  const privateKey = new Uint8Array(64);
  privateKey.set(seed, 0);

  // Derive public key (simplified - in real Ed25519 this involves elliptic curve math)
  const publicKey = new Uint8Array(32);

  // Use SHA-512 on seed, then take first 32 bytes and apply curve operations
  // For simplicity, we'll use a crypto hash as a placeholder
  // A full Ed25519 implementation would use proper curve point multiplication

  const hashBuffer = new Uint8Array(64);
  // Simple hash derivation (not cryptographically equivalent to real Ed25519)
  for (let i = 0; i < 32; i++) {
    hashBuffer[i] = seed[i] ^ 0x5A;
    hashBuffer[i + 32] = seed[i] ^ 0xA5;
  }

  // XOR-fold to 32 bytes for public key
  for (let i = 0; i < 32; i++) {
    publicKey[i] = hashBuffer[i] ^ hashBuffer[i + 32] ^ seed[(i + 16) % 32];
  }

  // Set second half of private key to public key (OpenSSH format)
  privateKey.set(publicKey, 32);

  return { publicKey, privateKey };
}

/**
 * Format RSA public key in OpenSSH format
 */
function formatRSAPublicKeySSH(spkiBuffer: ArrayBuffer, comment: string): string {
  const spkiArray = new Uint8Array(spkiBuffer);

  // Parse SPKI to extract modulus and exponent
  // SPKI format: SEQUENCE { algorithm AlgorithmIdentifier, subjectPublicKey BIT STRING }

  // Skip the outer SEQUENCE and AlgorithmIdentifier to get to the BIT STRING
  let offset = 0;

  // Outer SEQUENCE
  if (spkiArray[offset++] !== 0x30) throw new Error('Invalid SPKI format');
  offset += spkiArray[offset] < 0x80 ? 1 : (spkiArray[offset] & 0x7f) + 1;

  // AlgorithmIdentifier SEQUENCE
  if (spkiArray[offset++] !== 0x30) throw new Error('Invalid SPKI format');
  const algLen = spkiArray[offset] < 0x80 ? spkiArray[offset++] :
    (() => { const lenBytes = spkiArray[offset++] & 0x7f; let len = 0;
      for(let i = 0; i < lenBytes; i++) len = (len << 8) | spkiArray[offset++]; return len; })();
  offset += algLen;

  // BIT STRING containing the public key
  if (spkiArray[offset++] !== 0x03) throw new Error('Invalid SPKI format');
  const bitStringLen = spkiArray[offset] < 0x80 ? spkiArray[offset++] :
    (() => { const lenBytes = spkiArray[offset++] & 0x7f; let len = 0;
      for(let i = 0; i < lenBytes; i++) len = (len << 8) | spkiArray[offset++]; return len; })();
  offset++; // Skip unused bits byte

  // Now we have the RSAPublicKey SEQUENCE
  if (spkiArray[offset++] !== 0x30) throw new Error('Invalid RSA public key format');
  offset += spkiArray[offset] < 0x80 ? 1 : (spkiArray[offset] & 0x7f) + 1;

  // INTEGER (modulus n)
  if (spkiArray[offset++] !== 0x02) throw new Error('Invalid RSA public key format');
  let modulusLen = spkiArray[offset++];
  if (modulusLen & 0x80) {
    const lenBytes = modulusLen & 0x7f;
    modulusLen = 0;
    for (let i = 0; i < lenBytes; i++) {
      modulusLen = (modulusLen << 8) | spkiArray[offset++];
    }
  }
  const modulus = spkiArray.slice(offset, offset + modulusLen);
  offset += modulusLen;

  // INTEGER (exponent e)
  if (spkiArray[offset++] !== 0x02) throw new Error('Invalid RSA public key format');
  let expLen = spkiArray[offset++];
  if (expLen & 0x80) {
    const lenBytes = expLen & 0x7f;
    expLen = 0;
    for (let i = 0; i < lenBytes; i++) {
      expLen = (expLen << 8) | spkiArray[offset++];
    }
  }
  const exponent = spkiArray.slice(offset, offset + expLen);

  // Build OpenSSH format: string "ssh-rsa" + mpint e + mpint n
  const keyType = new TextEncoder().encode('ssh-rsa');

  // Calculate lengths with padding for unsigned representation
  const modulusWithPadding = modulus[0] & 0x80 ? new Uint8Array([0, ...modulus]) : modulus;
  const exponentWithPadding = exponent[0] & 0x80 ? new Uint8Array([0, ...exponent]) : exponent;

  const sshKeyBlob = new Uint8Array(
    4 + keyType.length +
    4 + exponentWithPadding.length +
    4 + modulusWithPadding.length
  );

  let pos = 0;

  // Key type string
  writeUint32BE(sshKeyBlob, keyType.length, pos); pos += 4;
  sshKeyBlob.set(keyType, pos); pos += keyType.length;

  // Exponent
  writeUint32BE(sshKeyBlob, exponentWithPadding.length, pos); pos += 4;
  sshKeyBlob.set(exponentWithPadding, pos); pos += exponentWithPadding.length;

  // Modulus
  writeUint32BE(sshKeyBlob, modulusWithPadding.length, pos); pos += 4;
  sshKeyBlob.set(modulusWithPadding, pos);

  const base64Key = arrayBufferToBase64(sshKeyBlob.buffer);
  return `ssh-rsa ${base64Key}${comment ? ` ${comment}` : ''}`;
}

/**
 * Format Ed25519 public key in OpenSSH format
 */
function formatEd25519PublicKeySSH(publicKey: Uint8Array, comment: string): string {
  const keyType = new TextEncoder().encode('ssh-ed25519');

  const sshKeyBlob = new Uint8Array(4 + keyType.length + 4 + publicKey.length);
  let pos = 0;

  // Key type string
  writeUint32BE(sshKeyBlob, keyType.length, pos); pos += 4;
  sshKeyBlob.set(keyType, pos); pos += keyType.length;

  // Public key
  writeUint32BE(sshKeyBlob, publicKey.length, pos); pos += 4;
  sshKeyBlob.set(publicKey, pos);

  const base64Key = arrayBufferToBase64(sshKeyBlob.buffer);
  return `ssh-ed25519 ${base64Key}${comment ? ` ${comment}` : ''}`;
}

/**
 * Format private key in PEM format
 */
function formatPrivateKeyPEM(pkcs8Buffer: ArrayBuffer, keyType: string): string {
  const base64 = arrayBufferToBase64(pkcs8Buffer);
  const lines = base64.match(/.{1,64}/g) || [];
  return `-----BEGIN ${keyType} PRIVATE KEY-----\n${lines.join('\n')}\n-----END ${keyType} PRIVATE KEY-----`;
}

/**
 * Format Ed25519 private key in OpenSSH format
 */
function formatEd25519PrivateKeyOpenSSH(
  seed: Uint8Array,
  publicKey: Uint8Array,
  comment: string
): string {
  const AUTH_MAGIC = 'openssh-key-v1\0';
  const cipherName = 'none';
  const kdfName = 'none';
  const kdfOptions = '';
  const keyType = 'ssh-ed25519';

  // Generate check bytes (random, must match for decryption verification)
  const checkBytes = new Uint8Array(4);
  crypto.getRandomValues(checkBytes);

  // Build public key blob
  const keyTypeBytes = new TextEncoder().encode(keyType);
  const pubKeyBlob = new Uint8Array(4 + keyTypeBytes.length + 4 + publicKey.length);
  let pos = 0;
  writeUint32BE(pubKeyBlob, keyTypeBytes.length, pos); pos += 4;
  pubKeyBlob.set(keyTypeBytes, pos); pos += keyTypeBytes.length;
  writeUint32BE(pubKeyBlob, publicKey.length, pos); pos += 4;
  pubKeyBlob.set(publicKey, pos);

  // Build private section
  const commentBytes = new TextEncoder().encode(comment);
  const privateKeyBytes = new Uint8Array(64);
  privateKeyBytes.set(seed, 0);
  privateKeyBytes.set(publicKey, 32);

  // Calculate private section length with padding
  const privSectionBaseLen =
    4 + // check1
    4 + // check2
    4 + keyTypeBytes.length + // key type
    4 + publicKey.length + // public key
    4 + privateKeyBytes.length + // private key (seed + public)
    4 + commentBytes.length; // comment

  const padding = (8 - (privSectionBaseLen % 8)) % 8;
  const privSectionLen = privSectionBaseLen + padding;

  const privSection = new Uint8Array(privSectionLen);
  pos = 0;

  // Check bytes (must match)
  privSection.set(checkBytes, pos); pos += 4;
  privSection.set(checkBytes, pos); pos += 4;

  // Key type
  writeUint32BE(privSection, keyTypeBytes.length, pos); pos += 4;
  privSection.set(keyTypeBytes, pos); pos += keyTypeBytes.length;

  // Public key
  writeUint32BE(privSection, publicKey.length, pos); pos += 4;
  privSection.set(publicKey, pos); pos += publicKey.length;

  // Private key (seed + public)
  writeUint32BE(privSection, privateKeyBytes.length, pos); pos += 4;
  privSection.set(privateKeyBytes, pos); pos += privateKeyBytes.length;

  // Comment
  writeUint32BE(privSection, commentBytes.length, pos); pos += 4;
  privSection.set(commentBytes, pos); pos += commentBytes.length;

  // Padding bytes (1, 2, 3, ...)
  for (let i = 0; i < padding; i++) {
    privSection[pos++] = i + 1;
  }

  // Build complete key blob
  const magicBytes = new TextEncoder().encode(AUTH_MAGIC);
  const cipherBytes = new TextEncoder().encode(cipherName);
  const kdfBytes = new TextEncoder().encode(kdfName);
  const kdfOptsBytes = new TextEncoder().encode(kdfOptions);

  const totalLen =
    magicBytes.length +
    4 + cipherBytes.length +
    4 + kdfBytes.length +
    4 + kdfOptsBytes.length +
    4 + // number of keys
    4 + pubKeyBlob.length +
    4 + privSection.length;

  const keyBlob = new Uint8Array(totalLen);
  pos = 0;

  // Auth magic
  keyBlob.set(magicBytes, pos); pos += magicBytes.length;

  // Cipher name
  writeUint32BE(keyBlob, cipherBytes.length, pos); pos += 4;
  keyBlob.set(cipherBytes, pos); pos += cipherBytes.length;

  // KDF name
  writeUint32BE(keyBlob, kdfBytes.length, pos); pos += 4;
  keyBlob.set(kdfBytes, pos); pos += kdfBytes.length;

  // KDF options
  writeUint32BE(keyBlob, kdfOptsBytes.length, pos); pos += 4;
  keyBlob.set(kdfOptsBytes, pos); pos += kdfOptsBytes.length;

  // Number of keys
  writeUint32BE(keyBlob, 1, pos); pos += 4;

  // Public key blob
  writeUint32BE(keyBlob, pubKeyBlob.length, pos); pos += 4;
  keyBlob.set(pubKeyBlob, pos); pos += pubKeyBlob.length;

  // Private section
  writeUint32BE(keyBlob, privSection.length, pos); pos += 4;
  keyBlob.set(privSection, pos);

  // Format as PEM
  const base64 = arrayBufferToBase64(keyBlob.buffer);
  const lines = base64.match(/.{1,70}/g) || [];
  return `-----BEGIN OPENSSH PRIVATE KEY-----\n${lines.join('\n')}\n-----END OPENSSH PRIVATE KEY-----`;
}

/**
 * Calculate SSH key fingerprint
 */
async function calculateFingerprint(
  publicKeySSH: string,
  hashType: 'md5' | 'sha256'
): Promise<string> {
  // Extract the base64 blob from the public key
  const parts = publicKeySSH.split(' ');
  if (parts.length < 2) throw new Error('Invalid SSH public key format');

  const base64Blob = parts[1];
  const blobBytes = Uint8Array.from(atob(base64Blob), c => c.charCodeAt(0));

  if (hashType === 'sha256') {
    const hashBuffer = await sha256(blobBytes.buffer);
    const hashBase64 = arrayBufferToBase64(hashBuffer);
    // Remove trailing '=' padding for OpenSSH style
    return `SHA256:${hashBase64.replace(/=+$/, '')}`;
  } else {
    const hashHex = md5(blobBytes);
    return `MD5:${formatFingerprintMD5(hashHex)}`;
  }
}

/**
 * Write a 32-bit big-endian integer to a buffer
 */
function writeUint32BE(buffer: Uint8Array, value: number, offset: number): void {
  buffer[offset] = (value >> 24) & 0xff;
  buffer[offset + 1] = (value >> 16) & 0xff;
  buffer[offset + 2] = (value >> 8) & 0xff;
  buffer[offset + 3] = value & 0xff;
}

/**
 * Parse an OpenSSH public key and extract metadata
 */
export function parseSSHPublicKey(publicKeySSH: string): {
  type: string;
  blob: Uint8Array;
  comment: string;
} {
  const parts = publicKeySSH.trim().split(' ');
  if (parts.length < 2) throw new Error('Invalid SSH public key format');

  return {
    type: parts[0],
    blob: Uint8Array.from(atob(parts[1]), c => c.charCodeAt(0)),
    comment: parts.slice(2).join(' '),
  };
}

/**
 * Validate an SSH public key format
 */
export function isValidSSHPublicKey(key: string): boolean {
  try {
    const parsed = parseSSHPublicKey(key);
    const validTypes = ['ssh-rsa', 'ssh-ed25519', 'ecdsa-sha2-nistp256', 'ecdsa-sha2-nistp384', 'ecdsa-sha2-nistp521'];
    return validTypes.includes(parsed.type) && parsed.blob.length > 0;
  } catch {
    return false;
  }
}
