'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { checkHIBP } from '@/lib/crypto/password';
import type { HIBPResult } from '@/types';

interface HIBPCheckerProps {
  password: string;
}

export function HIBPChecker({ password }: HIBPCheckerProps) {
  const [result, setResult] = useState<HIBPResult | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  // Reset result when password changes
  useEffect(() => {
    setResult(null);
  }, [password]);

  const handleCheck = async () => {
    if (!password) return;

    setIsChecking(true);
    try {
      const hibpResult = await checkHIBP(password);
      setResult(hibpResult);
    } catch (error) {
      setResult({
        isCompromised: false,
        occurrences: 0,
        checked: false,
        error: error instanceof Error ? error.message : 'Check failed',
      });
    } finally {
      setIsChecking(false);
    }
  };

  if (!password) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium">Have I Been Pwned?</h3>
          <p className="text-sm text-muted-foreground">
            Check if this password has appeared in data breaches
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleCheck}
          disabled={isChecking || !password}
        >
          {isChecking ? (
            <>
              <SpinnerIcon className="w-4 h-4 mr-2 animate-spin" />
              Checking...
            </>
          ) : (
            <>
              <SearchIcon className="w-4 h-4 mr-2" />
              Check
            </>
          )}
        </Button>
      </div>

      {result && (
        <>
          {result.error ? (
            <Alert className="border-yellow-500/50 bg-yellow-500/10">
              <WarningIcon className="h-4 w-4 text-yellow-500" />
              <AlertTitle className="text-yellow-600 dark:text-yellow-400">Check Failed</AlertTitle>
              <AlertDescription className="text-sm">
                {result.error}
              </AlertDescription>
            </Alert>
          ) : result.isCompromised ? (
            <Alert className="border-red-500/50 bg-red-500/10">
              <DangerIcon className="h-4 w-4 text-red-500" />
              <AlertTitle className="text-red-600 dark:text-red-400">Password Compromised!</AlertTitle>
              <AlertDescription className="text-sm">
                This password has been found in <strong>{result.occurrences.toLocaleString()}</strong> data breaches.
                You should never use this password.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-green-500/50 bg-green-500/10">
              <CheckIcon className="h-4 w-4 text-green-500" />
              <AlertTitle className="text-green-600 dark:text-green-400">Not Found in Breaches</AlertTitle>
              <AlertDescription className="text-sm">
                This password was not found in the HIBP database of breached passwords.
                This doesn&apos;t guarantee it&apos;s secure, but it&apos;s a good sign.
              </AlertDescription>
            </Alert>
          )}
        </>
      )}

      <p className="text-xs text-muted-foreground">
        <strong>Privacy:</strong> We use k-Anonymity - only the first 5 characters of your password&apos;s
        SHA-1 hash are sent to the API. Your actual password is never transmitted.{' '}
        <a
          href="https://haveibeenpwned.com/API/v3#SearchingPwnedPasswordsByRange"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          Learn more
        </a>
      </p>
    </div>
  );
}

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function WarningIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function DangerIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
