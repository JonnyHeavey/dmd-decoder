import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { validateDeletion } from "@/lib/dmd/core";

interface DeletionInputProps {
  onApply: (start: number, end: number) => void;
  onClear: () => void;
  currentDeletion: { start: number; end: number } | null;
}

export function DeletionInput({
  onApply,
  onClear,
  currentDeletion,
}: DeletionInputProps) {
  const [startInput, setStartInput] = useState<string>("");
  const [endInput, setEndInput] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  // Sync state with props
  useEffect(() => {
    if (currentDeletion) {
      setStartInput(currentDeletion.start.toString());
      setEndInput(currentDeletion.end.toString());
    } else {
      setStartInput("");
      setEndInput("");
    }
  }, [currentDeletion]);

  const handleApply = () => {
    setError(null);

    const start = parseInt(startInput, 10);
    const end = parseInt(endInput, 10);

    try {
      validateDeletion(start, end);
      onApply(start, end);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Invalid deletion range");
      }
    }
  };

  const handleClear = () => {
    setError(null);
    setStartInput("");
    setEndInput("");
    onClear();
  };

  return (
    <Card className="w-full max-w-lg mb-6">
      <CardHeader>
        <CardTitle>Enter Deletion Range</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-exon">Start Exon</Label>
              <Input
                id="start-exon"
                type="number"
                min={1}
                max={79}
                value={startInput}
                onChange={(e) => setStartInput(e.target.value)}
                placeholder="1-79"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-exon">End Exon</Label>
              <Input
                id="end-exon"
                type="number"
                min={1}
                max={79}
                value={endInput}
                onChange={(e) => setEndInput(e.target.value)}
                placeholder="1-79"
              />
            </div>
          </div>

          {error && (
            <div className="text-sm font-medium text-destructive">{error}</div>
          )}

          <div className="flex gap-2">
            <Button onClick={handleApply} className="flex-1">
              Apply Deletion
            </Button>
            <Button
              onClick={handleClear}
              variant="outline"
              className="flex-1"
            >
              Clear
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
