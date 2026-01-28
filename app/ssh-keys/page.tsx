'use client';

import { useState } from 'react';
import { KeyGenerator } from '@/components/ssh/KeyGenerator';
import { KeyDisplay } from '@/components/ssh/KeyDisplay';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { SSHKeyPair } from '@/types';

export default function SSHKeysPage() {
  const [generatedKey, setGeneratedKey] = useState<SSHKeyPair | null>(null);

  return (
    <div className="container px-4 py-8 md:px-6 md:py-12 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">SSH Key Generator</h1>
        <p className="text-muted-foreground">
          Generate secure SSH key pairs directly in your browser using the Web Crypto API.
          Your keys never leave your device.
        </p>
      </div>

      <Alert className="mb-6 bg-blue-500/10 border-blue-500/30">
        <InfoIcon className="h-4 w-4 text-blue-500" />
        <AlertDescription className="text-sm">
          <strong>Security Note:</strong> All cryptographic operations are performed client-side.
          No keys or sensitive data are transmitted to any server.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6">
        <KeyGenerator onKeyGenerated={setGeneratedKey} />

        {generatedKey && (
          <KeyDisplay
            keyPair={generatedKey}
            onClear={() => setGeneratedKey(null)}
          />
        )}
      </div>

      {/* Usage Instructions */}
      <div className="mt-12 space-y-6">
        <h2 className="text-xl font-semibold">How to Use Your SSH Keys</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="p-4 border rounded-lg">
            <h3 className="font-medium mb-2">1. Save Your Private Key</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Download the private key and save it to your SSH directory:
            </p>
            <code className="block text-xs bg-muted p-2 rounded">
              ~/.ssh/id_ed25519
            </code>
            <p className="text-sm text-muted-foreground mt-2">
              Set proper permissions:
            </p>
            <code className="block text-xs bg-muted p-2 rounded mt-1">
              chmod 600 ~/.ssh/id_ed25519
            </code>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-medium mb-2">2. Add Public Key to Server</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Copy the public key to your server&apos;s authorized_keys:
            </p>
            <code className="block text-xs bg-muted p-2 rounded whitespace-pre-wrap">
              cat id_ed25519.pub &gt;&gt; ~/.ssh/authorized_keys
            </code>
            <p className="text-sm text-muted-foreground mt-2">
              Or use ssh-copy-id:
            </p>
            <code className="block text-xs bg-muted p-2 rounded mt-1">
              ssh-copy-id -i id_ed25519.pub user@server
            </code>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-medium mb-2">3. Test Connection</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Connect to your server using the new key:
            </p>
            <code className="block text-xs bg-muted p-2 rounded">
              ssh -i ~/.ssh/id_ed25519 user@server
            </code>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-medium mb-2">4. Add to SSH Agent (optional)</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Add your key to the SSH agent for convenience:
            </p>
            <code className="block text-xs bg-muted p-2 rounded whitespace-pre-wrap">
              eval &quot;$(ssh-agent -s)&quot;{'\n'}ssh-add ~/.ssh/id_ed25519
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoIcon({ className }: { className?: string }) {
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
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}
