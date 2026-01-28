'use client';

import { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { StrengthMeter } from '@/components/password/StrengthMeter';
import { EntropyDisplay } from '@/components/password/EntropyDisplay';
import { HIBPChecker } from '@/components/password/HIBPChecker';
import { PasswordGenerator } from '@/components/password/PasswordGenerator';
import type { PasswordAnalysis } from '@/types';

export default function PasswordPage() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [analysis, setAnalysis] = useState<PasswordAnalysis | null>(null);

  const handleAnalysisChange = useCallback((newAnalysis: PasswordAnalysis | null) => {
    setAnalysis(newAnalysis);
  }, []);

  const handleGeneratedPassword = useCallback((generatedPassword: string) => {
    setPassword(generatedPassword);
    setShowPassword(true);
  }, []);

  return (
    <div className="container px-4 py-8 md:px-6 md:py-12 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Password Analyzer</h1>
        <p className="text-muted-foreground">
          Analyze password strength, check for breaches, and generate secure passwords.
          All analysis is performed client-side - your password never leaves your browser.
        </p>
      </div>

      <Tabs defaultValue="analyze" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="analyze">Analyze Password</TabsTrigger>
          <TabsTrigger value="generate">Generate Password</TabsTrigger>
        </TabsList>

        <TabsContent value="analyze" className="space-y-6">
          {/* Password Input */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LockIcon className="w-5 h-5" />
                Password Analysis
              </CardTitle>
              <CardDescription>
                Enter a password to analyze its strength and security
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password to analyze..."
                      className="pr-10 font-mono"
                    />
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setShowPassword(!showPassword)}
                    className="px-3"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="w-4 h-4" />
                    ) : (
                      <EyeIcon className="w-4 h-4" />
                    )}
                  </Button>
                  {password && (
                    <Button
                      variant="outline"
                      onClick={() => setPassword('')}
                      className="px-3"
                    >
                      <XIcon className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              <StrengthMeter password={password} onAnalysisChange={handleAnalysisChange} />
            </CardContent>
          </Card>

          {/* Entropy Stats */}
          {analysis && <EntropyDisplay analysis={analysis} />}

          {/* HIBP Check */}
          {password && (
            <Card>
              <CardContent className="pt-6">
                <HIBPChecker password={password} />
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="generate" className="space-y-6">
          <PasswordGenerator onPasswordGenerated={handleGeneratedPassword} />

          {/* Info about generated password */}
          <Card>
            <CardHeader>
              <CardTitle>About Generated Passwords</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>
                Passwords are generated using the Web Crypto API&apos;s{' '}
                <code className="bg-muted px-1 py-0.5 rounded">crypto.getRandomValues()</code>,
                which provides cryptographically secure random numbers.
              </p>
              <p>
                The generated passwords are never stored or transmitted. They exist only
                in your browser&apos;s memory until you close or refresh the page.
              </p>
              <Separator />
              <div className="space-y-2">
                <p className="font-medium text-foreground">Best practices:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Use a unique password for each account</li>
                  <li>Use a password manager to store passwords securely</li>
                  <li>Enable two-factor authentication where available</li>
                  <li>Minimum recommended length is 12-16 characters</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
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
