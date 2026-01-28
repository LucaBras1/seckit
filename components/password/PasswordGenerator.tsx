'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useClipboard } from '@/hooks/useClipboard';
import { generatePassword } from '@/lib/crypto/password';
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH, DEFAULT_PASSWORD_OPTIONS } from '@/lib/constants';
import type { PasswordGeneratorOptions } from '@/types';

interface PasswordGeneratorProps {
  onPasswordGenerated?: (password: string) => void;
}

export function PasswordGenerator({ onPasswordGenerated }: PasswordGeneratorProps) {
  const [options, setOptions] = useState<PasswordGeneratorOptions>(DEFAULT_PASSWORD_OPTIONS);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const { copied, copy } = useClipboard();

  const handleGenerate = useCallback(() => {
    const password = generatePassword(options);
    setGeneratedPassword(password);
    onPasswordGenerated?.(password);
  }, [options, onPasswordGenerated]);

  const handleCopy = async () => {
    if (generatedPassword) {
      await copy(generatedPassword);
    }
  };

  const updateOption = <K extends keyof PasswordGeneratorOptions>(
    key: K,
    value: PasswordGeneratorOptions[K]
  ) => {
    setOptions(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <WandIcon className="w-5 h-5" />
          Password Generator
        </CardTitle>
        <CardDescription>
          Generate cryptographically secure random passwords
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Length Slider */}
        <div className="space-y-3">
          <div className="flex justify-between">
            <Label>Length</Label>
            <span className="text-sm font-medium">{options.length} characters</span>
          </div>
          <Slider
            value={[options.length]}
            onValueChange={([value]) => updateOption('length', value)}
            min={PASSWORD_MIN_LENGTH}
            max={PASSWORD_MAX_LENGTH}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{PASSWORD_MIN_LENGTH}</span>
            <span>{PASSWORD_MAX_LENGTH}</span>
          </div>
        </div>

        {/* Character Options */}
        <div className="space-y-3">
          <Label>Character Types</Label>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Lowercase (a-z)</span>
              </div>
              <Switch
                checked={options.includeLowercase}
                onCheckedChange={(checked) => updateOption('includeLowercase', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Uppercase (A-Z)</span>
              </div>
              <Switch
                checked={options.includeUppercase}
                onCheckedChange={(checked) => updateOption('includeUppercase', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Numbers (0-9)</span>
              </div>
              <Switch
                checked={options.includeNumbers}
                onCheckedChange={(checked) => updateOption('includeNumbers', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Symbols (!@#$%^&*)</span>
              </div>
              <Switch
                checked={options.includeSymbols}
                onCheckedChange={(checked) => updateOption('includeSymbols', checked)}
              />
            </div>
          </div>
        </div>

        {/* Advanced Options */}
        <div className="space-y-3">
          <Label>Advanced Options</Label>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Exclude Similar</span>
                <p className="text-xs text-muted-foreground">i, l, 1, I, o, O, 0</p>
              </div>
              <Switch
                checked={options.excludeSimilar}
                onCheckedChange={(checked) => updateOption('excludeSimilar', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Exclude Ambiguous</span>
                <p className="text-xs text-muted-foreground">{`{ } [ ] ( ) / \\ ' " \` ~ , ; : . < >`}</p>
              </div>
              <Switch
                checked={options.excludeAmbiguous}
                onCheckedChange={(checked) => updateOption('excludeAmbiguous', checked)}
              />
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <Button onClick={handleGenerate} className="w-full">
          <RefreshIcon className="w-4 h-4 mr-2" />
          Generate Password
        </Button>

        {/* Generated Password Display */}
        {generatedPassword && (
          <div className="space-y-2">
            <Label>Generated Password</Label>
            <div className="flex gap-2">
              <Input
                readOnly
                value={generatedPassword}
                className="font-mono"
              />
              <Button variant="outline" onClick={handleCopy}>
                {copied ? (
                  <CheckIcon className="w-4 h-4" />
                ) : (
                  <CopyIcon className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function WandIcon({ className }: { className?: string }) {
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
      <path d="M15 4V2" />
      <path d="M15 16v-2" />
      <path d="M8 9h2" />
      <path d="M20 9h2" />
      <path d="M17.8 11.8 19 13" />
      <path d="M15 9h.01" />
      <path d="M17.8 6.2 19 5" />
      <path d="m3 21 9-9" />
      <path d="M12.2 6.2 11 5" />
    </svg>
  );
}

function RefreshIcon({ className }: { className?: string }) {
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
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}

function CopyIcon({ className }: { className?: string }) {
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
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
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
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
