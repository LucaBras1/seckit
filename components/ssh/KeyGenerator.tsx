'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generateSSHKeyPair } from '@/lib/crypto/ssh-keygen';
import { SSH_KEY_TYPES } from '@/lib/constants';
import type { SSHKeyType, SSHKeyPair } from '@/types';

interface KeyGeneratorProps {
  onKeyGenerated: (keyPair: SSHKeyPair) => void;
}

export function KeyGenerator({ onKeyGenerated }: KeyGeneratorProps) {
  const [keyType, setKeyType] = useState<SSHKeyType>('ed25519');
  const [comment, setComment] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const keyPair = await generateSSHKeyPair(keyType, comment || undefined);
      onKeyGenerated(keyPair);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate key');
    } finally {
      setIsGenerating(false);
    }
  };

  const selectedType = SSH_KEY_TYPES.find(t => t.value === keyType);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyIcon className="w-5 h-5" />
          Generate SSH Key
        </CardTitle>
        <CardDescription>
          Create a new SSH key pair for secure authentication
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="key-type">Key Type</Label>
          <Select value={keyType} onValueChange={(v) => setKeyType(v as SSHKeyType)}>
            <SelectTrigger id="key-type">
              <SelectValue placeholder="Select key type" />
            </SelectTrigger>
            <SelectContent>
              {SSH_KEY_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedType && (
            <p className="text-xs text-muted-foreground">{selectedType.description}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="comment">Comment (optional)</Label>
          <Input
            id="comment"
            placeholder="e.g., user@hostname"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            A comment helps identify the key (typically your email or hostname)
          </p>
        </div>

        {error && (
          <div className="p-3 text-sm text-red-500 bg-red-500/10 rounded-md">
            {error}
          </div>
        )}

        <Button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full"
        >
          {isGenerating ? (
            <>
              <SpinnerIcon className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <GenerateIcon className="w-4 h-4 mr-2" />
              Generate Key Pair
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

function KeyIcon({ className }: { className?: string }) {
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
      <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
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

function GenerateIcon({ className }: { className?: string }) {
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
      <path d="M12 3v3" />
      <path d="M18.5 13h-3" />
      <path d="M8.5 13h-3" />
      <path d="M12 21v-3" />
      <path d="m5.6 5.6 2.1 2.1" />
      <path d="m16.3 16.3 2.1 2.1" />
      <path d="m16.3 7.7 2.1-2.1" />
      <path d="m5.6 18.4 2.1-2.1" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}
