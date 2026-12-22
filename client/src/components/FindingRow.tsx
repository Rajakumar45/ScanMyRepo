import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import type { Finding } from "../types";
import { severityOf } from "../severity";

function describe(f: Finding) {
  if (f.category === "dependency") {
    const name = f.title.replace(/^Vulnerable dependency: /, "");
    const at = name.lastIndexOf("@");
    const total = Number(f.detail.match(/(\d+) advisory/)?.[1] ?? 0);
    return {
      title: at > 0 ? `${name.slice(0, at)} ${name.slice(at + 1)}` : name,
      note: total ? `${total} known ${total === 1 ? "vulnerability" : "vulnerabilities"}` : "",
      advisories: f.detail.match(/\b(?:GHSA|CVE|PYSEC|OSV|MAL)-[\w-]+/g) ?? [],
      total,
    };
  }
  const title = f.title
    .replace(/ committed to source$/, "")
    .replace("Generic Hardcoded Secret", "Hardcoded secret")
    .replace("Private Key Block", "Private key");
  return { title, note: "", advisories: [], total: 0 };
}

/** Shows `abcd***yz` as abcd█████yz. Returns null when there is nothing useful to show. */
function maskedValue(f: Finding) {
  if (f.category !== "secret") return null;
  const m = f.detail.match(/: (.*)\*\*\*(.*)$/);
  return m && /\w/.test(m[1]) ? { start: m[1], end: m[2] } : null;
}

export default function FindingRow({ finding, startOpen }: { finding: Finding; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const panel = useId();
  const sev = severityOf(finding.severity);
  const { title, note, advisories, total } = describe(finding);
  const masked = maskedValue(finding);

  return (
    <li className="hairline relative border-b last:border-b-0">
      <span className={`absolute inset-y-0 left-0 w-[3px] ${sev.bar}`} />
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={() => setOpen(!open)}
          className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 pl-5 pr-4 text-left transition-colors duration-150 hover:bg-page/60 sm:pl-6 sm:pr-5 md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)_auto]"
        >
          <span className={`justify-self-start rounded px-2 py-0.5 text-[13px] font-medium max-md:col-start-1 ${sev.bar} ${sev.key === "critical" ? "text-card" : "text-ink"}`}>
            {sev.label}
          </span>
          <span className="min-w-0 max-md:col-start-1">
            <span className="break-words font-medium">{title}</span>
            {note && <span className="block text-[13px] text-ink-2">{note}</span>}
          </span>
          {finding.file ? (
            <span className="min-w-0 break-all font-mono text-[13px] text-ink-2 max-md:col-start-1">
              {finding.file}
              {finding.line ? `:${finding.line}` : ""}
            </span>
          ) : (
            <span className="max-md:hidden" />
          )}
          <ChevronDown
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className={`text-ink-3 transition-transform duration-150 ease-out max-md:col-start-2 max-md:row-start-1 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>

      {open && (
        <div
          id={panel}
          className="animate-rise grid gap-6 pb-6 pl-5 pr-5 sm:pl-6 md:grid-cols-2 md:gap-4 md:pl-[7.5rem] md:pr-12"
        >
          <div className="space-y-3 text-[15px] leading-6 text-ink-2">
            {masked && (
              <p className="font-mono text-[13px] text-ink">
                {masked.start}
                <span className="redaction mx-0.5 w-20" />
                <span className="sr-only">hidden</span>
                {masked.end}
              </p>
            )}
            <p>{finding.explanation}</p>
          </div>
          <div className="space-y-3 text-[15px] leading-6">
            <p>
              <span className="block text-[13px] text-ink-2">How to fix it</span>
              {finding.fix}
            </p>
            {advisories.length > 0 && (
              <div>
                <p className="text-[13px] text-ink-2">
                  {total > advisories.length ? `First ${advisories.length} of ${total} advisories` : "Advisories"}
                </p>
                <ul className="flex flex-wrap gap-x-4 font-mono text-xs leading-6">
                  {advisories.map((id) => (
                    <li key={id}>
                      <a
                        href={`https://osv.dev/vulnerability/${id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-ink-3 underline-offset-4 transition-colors duration-150 hover:decoration-ink"
                      >
                        {id}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
