import { useState } from "react";
import { scanRepo } from "./api";
import type { ScanResult } from "./types";
import Coverage from "./components/Coverage";
import EvidenceSheet from "./components/EvidenceSheet";
import HowItWorks from "./components/HowItWorks";
import Logo from "./components/Logo";
import Questions from "./components/Questions";
import Report from "./components/Report";
import SampleReport from "./components/SampleReport";
import ScanForm from "./components/ScanForm";
import Scanning from "./components/Scanning";

const SAMPLE = "OWASP/NodeGoat";
const SOURCE = "https://github.com/Rajakumar45/ScanMyRepo";

export default function App() {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);

  async function scan(target: string) {
    const repo = target.trim();
    if (!repo || scanning) return;
    setUrl(repo);
    setScanning(repo);
    setError(null);
    setResult(null);
    window.scrollTo(0, 0);
    try {
      setResult(await scanRepo(repo));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setScanning(null);
    }
  }

  function reset() {
    setResult(null);
    setError(null);
    setUrl("");
  }

  const home = !scanning && !result;
  const form = (compact: boolean, id?: string) => (
    <ScanForm
      id={id}
      value={url}
      loading={!!scanning}
      compact={compact}
      onChange={setUrl}
      onSubmit={() => scan(url)}
    />
  );

  return (
    <div className="mx-auto flex min-h-screen max-w-[1280px] flex-col px-5 sm:px-8 lg:px-12">
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
        <button type="button" onClick={reset} disabled={!!scanning} aria-label="ScanMyRepo, start over" className="rounded">
          <Logo />
        </button>
        {!home && <div className="w-full sm:max-w-md sm:flex-1">{form(true)}</div>}
        {home && (
          <nav className="flex gap-8 text-[15px] text-ink-2 [&_a]:transition-colors [&_a]:duration-150 [&_a:hover]:text-ink">
            <a href="#example" className="max-md:hidden">Example report</a>
            <a href="#how" className="max-md:hidden">How it works</a>
            <a href="#checks" className="max-md:hidden">What it checks</a>
            <a href={SOURCE} target="_blank" rel="noreferrer">View source</a>
          </nav>
        )}
      </header>

      <main className="flex-1">
        {home && (
          <>
            <div className="grid items-center gap-12 pb-20 pt-10 lg:min-h-[calc(100vh-120px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:gap-16 lg:pb-24 lg:pt-4">
              <div>
                <h1 className="text-balance text-[40px] font-medium leading-[1.04] tracking-[-0.03em] sm:text-[56px] xl:text-[64px]">
                  Find the key you forgot in your repo
                </h1>
                <p className="mt-5 max-w-[32rem] text-lg leading-7 text-ink-2">
                  Paste a public GitHub link. ScanMyRepo looks for leaked keys, vulnerable packages
                  and risky files, then tells you how to fix each one.
                </p>
                <div className="mt-8 max-w-[34rem]">
                  {form(false)}
                  <p
                    role={error ? "alert" : undefined}
                    className={`mt-3 text-sm ${error ? "text-critical" : "text-ink-2"}`}
                  >
                    {error ?? "No sign-up. Your code is read once and not saved."}
                  </p>
                </div>
              </div>
              <EvidenceSheet onRun={() => scan(SAMPLE)} />
            </div>
            <SampleReport onRun={() => scan(SAMPLE)} />
            <HowItWorks />
            <Coverage />
            <Questions />
            <section className="mb-16 grid items-center gap-x-16 gap-y-6 rounded-2xl bg-card px-6 py-10 sm:px-10 lg:mb-20 lg:grid-cols-2 lg:py-14">
              <h2 className="text-balance text-[28px] font-medium leading-[1.1] tracking-[-0.02em] sm:text-[36px]">
                Check your repo before someone else does
              </h2>
              {form(false, "repo-end")}
            </section>
          </>
        )}
        {scanning && <Scanning repo={scanning} />}
        {result && <Report key={result.repo} result={result} />}
      </main>

      <footer className="hairline flex flex-wrap justify-between gap-x-8 gap-y-2 border-t py-6 text-sm text-ink-2">
        <span>Built by Raja Kumar in Bangalore</span>
        <a
          href={SOURCE}
          target="_blank"
          rel="noreferrer"
          className="transition-colors duration-150 hover:text-ink"
        >
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
