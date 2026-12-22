import type { Category, Finding, ScanResult } from "../types";
import { plural, SEVERITIES } from "../severity";

const LEVELS = [
  { key: "clear", label: "Clear", color: "bg-clear" },
  { key: "light", label: "Light risk", color: "bg-medium" },
  { key: "high", label: "High risk", color: "bg-high" },
  { key: "critical", label: "Critical risk", color: "bg-critical" },
] as const;

function levelOf({ summary }: ScanResult) {
  if (summary.critical) return 3;
  if (summary.high) return 2;
  return summary.total ? 1 : 0;
}

/** Which of the four levels this repo falls in. */
export function RiskScale({ result }: { result: ScanResult }) {
  const current = levelOf(result);
  return (
    <ol className="mt-8 grid grid-cols-4 gap-1" aria-label="Risk level">
      {LEVELS.map((level, i) => (
        <li key={level.key} aria-current={i === current ? "true" : undefined}>
          <span
            className={`block h-4 rounded-[3px] ${level.color} ${i === current ? "" : "opacity-20"}`}
          />
          <span
            className={`mt-2 block text-[13px] sm:text-[15px] ${
              i === current ? "font-semibold text-ink" : "text-ink-3"
            }`}
          >
            {level.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

interface Check {
  name: string;
  found: Finding[];
  /** What was looked at, or why it wasn't. */
  scope: string;
  checked: boolean;
}

function packageScope(result: ScanResult): Pick<Check, "scope" | "checked"> {
  const c = result.coverage;
  if (!c) return { scope: "", checked: true };
  if (c.lookup_failed) {
    return { scope: "The vulnerability database didn't respond. Scan again later", checked: false };
  }
  if (c.packages_listed === 0) {
    return { scope: "No packages listed in package.json or requirements.txt", checked: false };
  }
  const skipped = Math.max(0, c.packages_listed - c.packages_checked);
  if (c.packages_checked === 0) {
    return {
      scope: `${plural(skipped, "package")} listed without an exact version, like Flask==3.0.0`,
      checked: false,
    };
  }
  return {
    scope:
      `${plural(c.packages_checked, "package")} checked` +
      (skipped ? `, ${skipped} skipped without an exact version` : ""),
    checked: true,
  };
}

/** One bar per check: green when clear, split by severity when not, striped when skipped. */
export function CheckBars({ result }: { result: ScanResult }) {
  const of = (c: Category) => result.findings.filter((f) => f.category === c);
  const files = result.coverage?.files_capped
    ? `First ${plural(result.summary.files_scanned, "file")} checked`
    : `${plural(result.summary.files_scanned, "file")} checked`;
  const checks: Check[] = [
    { name: "Keys and passwords", found: of("secret"), scope: files, checked: true },
    { name: "Packages", found: of("dependency"), ...packageScope(result) },
    { name: "Risky files", found: of("config"), scope: files, checked: true },
  ];

  return (
    <ul className="mt-8 rounded-xl bg-card px-5 sm:px-6">
      {checks.map((check) => (
        <li
          key={check.name}
          className="hairline grid gap-x-6 gap-y-2 border-b py-4 last:border-b-0 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_7rem] md:items-center"
        >
          <div>
            <p className="font-medium">{check.name}</p>
            <p className="text-[13px] text-ink-2">{check.scope}</p>
          </div>
          <div className="flex h-3 gap-0.5" aria-hidden="true">
            {!check.checked && <span className="unchecked flex-1 rounded-[2px]" />}
            {check.checked && check.found.length === 0 && (
              <span className="flex-1 rounded-[2px] bg-clear" />
            )}
            {SEVERITIES.map((s) => {
              const n = check.found.filter((f) => f.severity === s.key).length;
              return n ? (
                <span
                  key={s.key}
                  style={{ flexGrow: n }}
                  className={`min-w-2 basis-0 rounded-[2px] ${s.bar}`}
                />
              ) : null;
            })}
          </div>
          <p className="text-[15px] font-medium md:text-right">
            {!check.checked
              ? "Not checked"
              : check.found.length
                ? plural(check.found.length, "problem")
                : "Clear"}
          </p>
        </li>
      ))}
    </ul>
  );
}
