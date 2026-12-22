const STEPS = [
  {
    title: "Paste a link",
    body: "Any public GitHub repo works, yours or someone else's. There's no account to create and nothing to install.",
  },
  {
    title: "It reads the code",
    body: "The files are searched for leaked keys, and your packages are looked up in a public list of known vulnerabilities.",
  },
  {
    title: "Fix from the top",
    body: "The most serious problems come first, each with the file it's in, why it matters and what to do about it.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="hairline border-t py-16 lg:py-20">
      <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.01em]">How it works</h2>
      <ol className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <span className="font-mono text-sm text-ink-3">{i + 1}</span>
            <h3 className="mt-2 text-lg font-medium">{step.title}</h3>
            <p className="mt-1 leading-6 text-ink-2">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
