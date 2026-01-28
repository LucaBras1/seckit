'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useClipboard } from '@/hooks/useClipboard';
import type { SSHKeyPair } from '@/types';

interface KeyDisplayProps {
  keyPair: SSHKeyPair;
  onClear: () => void;
}

export function KeyDisplay({ keyPair, onClear }: KeyDisplayProps) {
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const { copied, copy } = useClipboard();
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = async (text: string, field: string) => {
    const success = await copy(text);
    if (success) {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getKeyTypeBadge = () => {
    switch (keyPair.type) {
      case 'ed25519':
        return <Badge variant="secondary">Ed25519</Badge>;
      case 'rsa-4096':
        return <Badge variant="secondary">RSA 4096-bit</Badge>;
      case 'rsa-2048':
        return <Badge variant="secondary">RSA 2048-bit</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Generated Key Pair
              {getKeyTypeBadge()}
            </CardTitle>
            <CardDescription>
              Created {new Date(keyPair.createdAt).toLocaleString()}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={onClear}>
            Clear
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Fingerprints */}
        <div className="p-4 bg-muted/50 rounded-lg space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">SHA256:</span>
            <code className="text-xs bg-background px-2 py-1 rounded break-all">
              {keyPair.fingerprintSHA256}
            </code>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={() => handleCopy(keyPair.fingerprintSHA256, 'sha256')}
            >
              {copiedField === 'sha256' ? <CheckIcon className="w-3 h-3" /> : <CopyIcon className="w-3 h-3" />}
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">MD5:</span>
            <code className="text-xs bg-background px-2 py-1 rounded break-all">
              {keyPair.fingerprint}
            </code>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={() => handleCopy(keyPair.fingerprint, 'md5')}
            >
              {copiedField === 'md5' ? <CheckIcon className="w-3 h-3" /> : <CopyIcon className="w-3 h-3" />}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="public">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="public">Public Key</TabsTrigger>
            <TabsTrigger value="private">Private Key</TabsTrigger>
          </TabsList>

          <TabsContent value="public" className="space-y-3">
            <div className="space-y-2">
              <Label>Public Key (OpenSSH format)</Label>
              <Textarea
                readOnly
                value={keyPair.publicKey}
                className="font-mono text-xs h-24"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(keyPair.publicKey, 'public')}
              >
                {copiedField === 'public' ? (
                  <>
                    <CheckIcon className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-4 h-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownload(keyPair.publicKey, `${keyPair.name}.pub`)}
              >
                <DownloadIcon className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Add this to your server&apos;s ~/.ssh/authorized_keys file
            </p>
          </TabsContent>

          <TabsContent value="private" className="space-y-3">
            <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-md text-sm text-yellow-600 dark:text-yellow-400">
              <strong>Warning:</strong> Keep your private key secure. Never share it with anyone.
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Private Key</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPrivateKey(!showPrivateKey)}
                >
                  {showPrivateKey ? (
                    <>
                      <EyeOffIcon className="w-4 h-4 mr-2" />
                      Hide
                    </>
                  ) : (
                    <>
                      <EyeIcon className="w-4 h-4 mr-2" />
                      Show
                    </>
                  )}
                </Button>
              </div>
              {showPrivateKey ? (
                <Textarea
                  readOnly
                  value={keyPair.privateKey}
                  className="font-mono text-xs h-48"
                />
              ) : (
                <div className="h-48 bg-muted/50 rounded-md flex items-center justify-center text-muted-foreground">
                  Click &quot;Show&quot; to reveal the private key
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(keyPair.privateKey, 'private')}
                disabled={!showPrivateKey}
              >
                {copiedField === 'private' ? (
                  <>
                    <CheckIcon className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-4 h-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownload(keyPair.privateKey, keyPair.name)}
              >
                <DownloadIcon className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Save this file as ~/.ssh/{keyPair.name} and run: chmod 600 ~/.ssh/{keyPair.name}
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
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

function DownloadIcon({ className }: { className?: string }) {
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
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}

function EyeIcon({ className }: { className?: string }) {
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
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon({ className }: { className?: string }) {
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
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}
