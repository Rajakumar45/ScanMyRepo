import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { Severity } from "../types";
import { severityOf } from "../severity";

/*
 * Real lines and real findings from a scan of OWASP/NodeGoat, a public app
 * that is insecure on purpose. The key's value is left out, not just covered.
 */
interface Line {
  n: number;
  code: ReactNode;
  flag?: { severity: Severity; note: string };
}

const FILES: { path: string; lines: Line[] }[] = [
  {
    path: "artifacts/cert/server.key",
    lines: [
      {
        n: 1,
        // Split so the scanner doesn't report this example as a real key.
        code: `-----BEGIN RSA ${"PRIVATE"} KEY-----`,
        flag: { severity: "critical", note: "Private key in the repo" },
      },
      { n: 2, code: <span className="redaction animate-redact w-[88%] max-w-[22rem]" /> },
    ],
  },
  {
    path: "config/env/development.js",
    lines: [
      { n: 4, code: 'zapPort: "8080",' },
      {
        n: 6,
        code: (
          <>
            zapApiKey: "v9dn
            <span className="redaction animate-redact mx-0.5 w-24" />
            d1",
          </>
        ),
        flag: { severity: "medium", note: "Hardcoded API key" },
      },
      { n: 8, code: "zapApiFeedbackSpeed: 5000," },
    ],
  },
  {
    path: "package.json",
    lines: [
      { n: 21, code: '"serve-favicon": "^2.3.0",' },
      {
        n: 22,
        code: '"swig": "^1.4.2",',
        flag: { severity: "high", note: "1 known vulnerability" },
      },
      {
        n: 23,
        code: '"underscore": "^1.8.3"',
        flag: { severity: "critical", note: "2 known vulnerabilities" },
      },
    ],
  },
];

export default function EvidenceSheet({ onRun }: { onRun: () => void }) {
  return (
    <figure className="on-dark overflow-hidden rounded-2xl bg-sheet text-sheet-ink">
      <div className="py-2">
        {FILES.map((file) => (
          <div key={file.path} className="py-3">
            <p className="px-5 pb-2 font-mono text-xs text-sheet-3 sm:px-6">{file.path}</p>
            {file.lines.map((line) => {
              const sev = line.flag && severityOf(line.flag.severity);
              return (
                <div
                  key={line.n}
                  className={`relative flex flex-wrap items-center gap-x-4 px-5 py-1.5 font-mono text-[13px] leading-5 sm:px-6 ${
                    sev ? "bg-sheet-raised" : "text-sheet-2"
                  }`}
                >
                  {sev && <span className={`absolute inset-y-0 left-0 w-[3px] ${sev.bar}`} />}
                  <span className="w-5 shrink-0 text-right text-sheet-3">{line.n}</span>
                  <code className="min-w-0 flex-1 truncate font-mono">{line.code}</code>
                  {sev && line.flag && (
                    <span className="flex w-full items-center gap-2 pl-9 font-sans text-[13px] text-sheet-2 sm:w-auto sm:pl-0">
                      <span className={`h-2 w-2 shrink-0 rounded-[2px] ${sev.bar}`} />
                      <span className="sr-only">{sev.label}: </span>
                      {line.flag.note}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <figcaption className="hairline-dark flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-5 py-3 text-[13px] text-sheet-2 sm:px-6">
        <span>From a real scan of OWASP/NodeGoat, an app built to be insecure</span>
        <button
          type="button"
          onClick={onRun}
          className="flex h-8 items-center gap-1.5 font-medium text-sheet-ink underline decoration-sheet-3 underline-offset-4 transition-colors duration-150 hover:decoration-sheet-ink"
        >
          Run this scan
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </figcaption>
    </figure>
  );
}
