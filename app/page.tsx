import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { APP_NAME } from '@/lib/constants';

export default function HomePage() {
  return (
    <div className="container px-4 py-8 md:px-6 md:py-12">
      {/* Hero Section */}
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl mb-4">
          {APP_NAME}
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          White Hat Security Toolkit for IT Professionals
        </p>
        <p className="text-muted-foreground max-w-3xl mx-auto">
          A collection of client-side security tools for ethical hackers, penetration testers,
          and IT professionals. All cryptographic operations run entirely in your browser -
          no data is ever sent to any server.
        </p>
      </section>

      {/* Legal Disclaimer */}
      <Alert className="mb-12 max-w-4xl mx-auto border-yellow-500/50 bg-yellow-500/10">
        <WarningIcon className="h-5 w-5 text-yellow-500" />
        <AlertTitle className="text-yellow-600 dark:text-yellow-400">Legal Disclaimer</AlertTitle>
        <AlertDescription className="text-muted-foreground">
          <p className="mb-2">
            This toolkit is intended for <strong>educational purposes</strong> and{' '}
            <strong>authorized security testing only</strong>. By using these tools, you agree to:
          </p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Use them only on systems you own or have explicit written permission to test</li>
            <li>Comply with all applicable local, state, national, and international laws</li>
            <li>Take full responsibility for any consequences of using these tools</li>
            <li>Never use these tools for malicious purposes or unauthorized access</li>
          </ul>
          <p className="mt-2 text-sm">
            The developers of {APP_NAME} are not responsible for any misuse or damage caused by these tools.
          </p>
        </AlertDescription>
      </Alert>

      {/* Features */}
      <section className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto mb-12">
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full" />
          <CardHeader>
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <KeyIcon className="w-6 h-6 text-primary" />
            </div>
            <CardTitle>SSH Key Generator</CardTitle>
            <CardDescription>
              Generate secure SSH key pairs directly in your browser
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-2 mb-6">
              <li className="flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-green-500" />
                Ed25519 and RSA (2048/4096-bit) support
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-green-500" />
                OpenSSH format output
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-green-500" />
                MD5 and SHA256 fingerprints
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-green-500" />
                Export and download keys
              </li>
            </ul>
            <Button asChild className="w-full">
              <Link href="/ssh-keys">Generate SSH Keys</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full" />
          <CardHeader>
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <LockIcon className="w-6 h-6 text-primary" />
            </div>
            <CardTitle>Password Analyzer</CardTitle>
            <CardDescription>
              Analyze password strength and generate secure passwords
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-2 mb-6">
              <li className="flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-green-500" />
                Real-time strength analysis
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-green-500" />
                Entropy calculation
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-green-500" />
                Have I Been Pwned integration
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="w-4 h-4 text-green-500" />
                Secure password generator
              </li>
            </ul>
            <Button asChild className="w-full">
              <Link href="/password">Analyze Passwords</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Security Features */}
      <section className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-8">Security First</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="text-center p-4">
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-3">
              <BrowserIcon className="w-6 h-6 text-green-500" />
            </div>
            <h3 className="font-semibold mb-2">Client-Side Only</h3>
            <p className="text-sm text-muted-foreground">
              All operations run in your browser. No data is ever sent to our servers.
            </p>
          </div>
          <div className="text-center p-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-3">
              <ShieldIcon className="w-6 h-6 text-blue-500" />
            </div>
            <h3 className="font-semibold mb-2">Web Crypto API</h3>
            <p className="text-sm text-muted-foreground">
              Uses browser&apos;s native cryptographic APIs for secure random generation.
            </p>
          </div>
          <div className="text-center p-4">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-3">
              <EyeOffIcon className="w-6 h-6 text-purple-500" />
            </div>
            <h3 className="font-semibold mb-2">Privacy Preserving</h3>
            <p className="text-sm text-muted-foreground">
              HIBP check uses k-Anonymity - only partial hash sent, never your password.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

// Icons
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

function LockIcon({ className }: { className?: string }) {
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
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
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

function BrowserIcon({ className }: { className?: string }) {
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
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="M2 8h20" />
      <path d="M6 6v.01" />
    </svg>
  );
}

function ShieldIcon({ className }: { className?: string }) {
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
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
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
