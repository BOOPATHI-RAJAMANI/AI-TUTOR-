import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Mode } from "@/types";

interface ModeSelectorProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}

export function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="flex items-center justify-center space-x-6 p-6 bg-card rounded-lg border border-border shadow-soft">
      <div className="flex items-center space-x-3">
        <Label 
          htmlFor="mode-switch" 
          className={`text-sm font-medium transition-smooth ${
            mode === 'explain' ? 'text-primary' : 'text-muted-foreground'
          }`}
        >
          Explain
        </Label>
        <Switch
          id="mode-switch"
          checked={mode === 'doubt'}
          onCheckedChange={(checked) => onModeChange(checked ? 'doubt' : 'explain')}
          className="data-[state=checked]:bg-primary"
        />
        <Label 
          htmlFor="mode-switch" 
          className={`text-sm font-medium transition-smooth ${
            mode === 'doubt' ? 'text-primary' : 'text-muted-foreground'
          }`}
        >
          Ask Doubt
        </Label>
      </div>
    </div>
  );
}