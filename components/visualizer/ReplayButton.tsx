import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

interface ReplayButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

/**
 * Replay Animation Button
 * 
 * Allows users to re-watch the deletion visualization sequence without
 * re-entering the deletion range. Appears after the animation completes
 * and disappears during playback.
 */
export const ReplayButton = ({ onClick, disabled }: ReplayButtonProps) => {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      variant="outline"
      size="sm"
      className="gap-2"
      aria-label="Replay deletion animation"
    >
      <RotateCcw className="h-4 w-4" />
      Replay Animation
    </Button>
  );
};
