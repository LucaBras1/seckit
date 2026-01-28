'use client';

import { useMemo } from 'react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { analyzePassword, getStrengthLabel } from '@/lib/crypto/password';
import { cn } from '@/lib/utils';
import type { PasswordAnalysis, PasswordStrength } from '@/types';

interface StrengthMeterProps {
  password: string;
  onAnalysisChange?: (analysis: PasswordAnalysis | null) => void;
}

export function StrengthMeter({ password, onAnalysisChange }: StrengthMeterProps) {
  const analysis = useMemo(() => {
    if (!password) {
      onAnalysisChange?.(null);
      return null;
    }
    const result = analyzePassword(password);
    onAnalysisChange?.(result);
    return result;
  }, [password, onAnalysisChange]);

  if (!analysis) {
    return (
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Password Strength</span>
          <span className="text-muted-foreground">Enter a password</span>
        </div>
        <Progress value={0} className="h-2" />
      </div>
    );
  }

  const strengthColor = getStrengthColorClass(analysis.strength);
  const strengthBgColor = getStrengthBgClass(analysis.strength);

  return (
    <div className="space-y-4">
      {/* Main Strength Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Password Strength</span>
          <Badge variant="outline" className={cn('font-medium', strengthColor)}>
            {getStrengthLabel(analysis.strength)}
          </Badge>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={cn('h-full transition-all duration-300', strengthBgColor)}
            style={{ width: `${analysis.score}%` }}
          />
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="flex items-center gap-2">
          {analysis.hasLowercase ? (
            <CheckIcon className="w-4 h-4 text-green-500" />
          ) : (
            <XIcon className="w-4 h-4 text-muted-foreground" />
          )}
          <span className={analysis.hasLowercase ? '' : 'text-muted-foreground'}>
            Lowercase (a-z)
          </span>
        </div>
        <div className="flex items-center gap-2">
          {analysis.hasUppercase ? (
            <CheckIcon className="w-4 h-4 text-green-500" />
          ) : (
            <XIcon className="w-4 h-4 text-muted-foreground" />
          )}
          <span className={analysis.hasUppercase ? '' : 'text-muted-foreground'}>
            Uppercase (A-Z)
          </span>
        </div>
        <div className="flex items-center gap-2">
          {analysis.hasNumbers ? (
            <CheckIcon className="w-4 h-4 text-green-500" />
          ) : (
            <XIcon className="w-4 h-4 text-muted-foreground" />
          )}
          <span className={analysis.hasNumbers ? '' : 'text-muted-foreground'}>
            Numbers (0-9)
          </span>
        </div>
        <div className="flex items-center gap-2">
          {analysis.hasSymbols ? (
            <CheckIcon className="w-4 h-4 text-green-500" />
          ) : (
            <XIcon className="w-4 h-4 text-muted-foreground" />
          )}
          <span className={analysis.hasSymbols ? '' : 'text-muted-foreground'}>
            Symbols (!@#$)
          </span>
        </div>
      </div>

      {/* Warnings */}
      {(analysis.hasRepeatingChars || analysis.hasSequentialChars || analysis.hasCommonPatterns) && (
        <div className="space-y-1">
          {analysis.hasRepeatingChars && (
            <div className="flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-400">
              <WarningIcon className="w-4 h-4" />
              Contains repeating characters
            </div>
          )}
          {analysis.hasSequentialChars && (
            <div className="flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-400">
              <WarningIcon className="w-4 h-4" />
              Contains sequential characters
            </div>
          )}
          {analysis.hasCommonPatterns && (
            <div className="flex items-center gap-2 text-sm text-red-500">
              <WarningIcon className="w-4 h-4" />
              Contains common patterns
            </div>
          )}
        </div>
      )}

      {/* Suggestions */}
      {analysis.suggestions.length > 0 && (
        <div className="p-3 bg-muted/50 rounded-lg">
          <p className="text-sm font-medium mb-2">Suggestions:</p>
          <ul className="text-sm text-muted-foreground space-y-1">
            {analysis.suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-primary">-</span>
                {suggestion}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function getStrengthColorClass(strength: PasswordStrength): string {
  switch (strength) {
    case 'very-weak':
      return 'text-red-500 border-red-500';
    case 'weak':
      return 'text-orange-500 border-orange-500';
    case 'medium':
      return 'text-yellow-500 border-yellow-500';
    case 'strong':
      return 'text-lime-500 border-lime-500';
    case 'very-strong':
      return 'text-green-500 border-green-500';
    default:
      return 'text-gray-500 border-gray-500';
  }
}

function getStrengthBgClass(strength: PasswordStrength): string {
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
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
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
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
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
