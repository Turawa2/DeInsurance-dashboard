import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface TokenInputProps {
  value: string;
  onChange: (val: string) => void;
  maxAmount?: number;
  tokenSymbol?: string;
  label?: string;
}

export function TokenInput({ value, onChange, maxAmount, tokenSymbol = "DINS", label }: TokenInputProps) {
  return (
    <div className="space-y-2">
      {label && <label className="text-sm text-muted-foreground">{label}</label>}
      <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 p-1">
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0.00"
          className="border-0 bg-transparent text-lg font-heading focus-visible:ring-0 focus-visible:ring-offset-0"
        />
        <div className="flex items-center gap-2 pr-2">
          {maxAmount !== undefined && (
            <Button variant="ghost" size="sm" className="h-7 text-xs text-primary hover:text-primary" onClick={() => onChange(String(maxAmount))}>
              MAX
            </Button>
          )}
          <span className="text-sm font-semibold text-muted-foreground">{tokenSymbol}</span>
        </div>
      </div>
      {maxAmount !== undefined && (
        <p className="text-xs text-muted-foreground">Balance: {maxAmount.toLocaleString()} {tokenSymbol}</p>
      )}
    </div>
  );
}
