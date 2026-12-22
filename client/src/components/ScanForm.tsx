import { ArrowRight } from "lucide-react";

interface Props {
  id?: string;
  value: string;
  loading: boolean;
  compact?: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export default function ScanForm({ id = "repo", value, loading, compact, onChange, onSubmit }: Props) {
  const height = compact ? "h-10" : "h-12";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex w-full gap-2"
    >
      <label htmlFor={id} className="sr-only">
        Public GitHub repo
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="github.com/owner/repo"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className={`${height} hairline min-w-0 flex-1 rounded-lg border bg-card px-4 font-mono text-base text-ink placeholder:text-ink-3 sm:text-sm`}
      />
      <button
        type="submit"
        disabled={loading || !value.trim()}
        className={`${height} flex shrink-0 items-center gap-2 rounded-lg bg-ink px-5 text-[15px] font-medium text-card transition-[background-color,transform] duration-150 ease-out hover:bg-[#2a312e] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-raised disabled:text-ink-3`}
      >
        Scan
        <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </form>
  );
}
