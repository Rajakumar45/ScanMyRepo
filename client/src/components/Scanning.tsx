import { useEffect, useState } from "react";

export default function Scanning({ repo }: { repo: string }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section role="status" className="min-h-[50vh] pb-20 pt-10 lg:pt-14">
      <p className="break-all font-mono text-sm text-ink-2">{repo}</p>
      <p className="mt-2 text-[36px] font-medium leading-[1.08] tracking-[-0.02em] sm:text-[48px]">
        Reading the code
      </p>
      <div className="mt-8 h-3 overflow-hidden rounded-[2px] bg-raised">
        <div className="animate-sweep h-full w-1/4 bg-ink" />
      </div>
      <p className="mt-4 text-[15px] text-ink-2">
        {seconds < 10
          ? "Most repos take a few seconds"
          : "Still going. Large repos and busy times on GitHub take longer"}
        <span aria-hidden="true" className="tabular-nums"> · {seconds}s</span>
      </p>
    </section>
  );
}
