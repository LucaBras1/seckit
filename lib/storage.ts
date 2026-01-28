/**
 * localStorage helpers for SecKit
 */

import { STORAGE_KEYS } from './constants';
import type { StoredKeyReference, Theme } from '@/types';

/**
 * Get stored SSH key references (metadata only, not private keys)
 */
export function getStoredKeyReferences(): StoredKeyReference[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEYS.sshKeys);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

/**
 * Save SSH key reference
 */
export function saveKeyReference(ref: StoredKeyReference): void {
  if (typeof window === 'undefined') return;

  const refs = getStoredKeyReferences();
  const existingIndex = refs.findIndex(r => r.id === ref.id);

  if (existingIndex >= 0) {
    refs[existingIndex] = ref;
  } else {
    refs.push(ref);
  }

  localStorage.setItem(STORAGE_KEYS.sshKeys, JSON.stringify(refs));
}

/**
 * Delete SSH key reference
 */
export function deleteKeyReference(id: string): void {
  if (typeof window === 'undefined') return;

  const refs = getStoredKeyReferences();
  const filtered = refs.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.sshKeys, JSON.stringify(filtered));
}

/**
 * Get theme preference
 */
export function getStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'system';

  try {
    const stored = localStorage.getItem(STORAGE_KEYS.theme);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
    return 'system';
  } catch {
    return 'system';
  }
}

/**
 * Save theme preference
 */
export function saveTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}

/**
 * Clear all SecKit data from localStorage
 */
export function clearAllData(): void {
  if (typeof window === 'undefined') return;

  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}
