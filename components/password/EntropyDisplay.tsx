'use client';

import { Card, CardContent } from '@/components/ui/card';
import type { PasswordAnalysis } from '@/types';

interface EntropyDisplayProps {
  analysis: PasswordAnalysis | null;
}

export function EntropyDisplay({ analysis }: EntropyDisplayProps) {
  if (!analysis) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="pt-4">
          <div className="text-2xl font-bold">{analysis.length}</div>
          <p className="text-xs text-muted-foreground">Characters</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          <div className="text-2xl font-bold">{analysis.entropy.toFixed(1)}</div>
          <p className="text-xs text-muted-foreground">Entropy (bits)</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          <div className="text-2xl font-bold">{analysis.score}</div>
          <p className="text-xs text-muted-foreground">Score (0-100)</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          <div className="text-lg font-bold truncate" title={analysis.estimatedCrackTime}>
            {analysis.estimatedCrackTime}
          </div>
          <p className="text-xs text-muted-foreground">Crack Time</p>
        </CardContent>
      </Card>
    </div>
  );
}
