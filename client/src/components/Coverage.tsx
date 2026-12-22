const CHECKS = [
  {
    title: "Keys and passwords",
    body: "AWS, GitHub, Google, Stripe, Slack, OpenAI and Anthropic keys, private keys, and passwords typed straight into code.",
  },
  {
    title: "Vulnerable packages",
    body: "Versions listed in package.json and requirements.txt, checked against the public OSV.dev database.",
  },
  {
    title: "Files that shouldn't be there",
    body: "Committed .env files, SSH keys and credentials files, or a missing .gitignore.",
  },
];

export default function Coverage() {
  return (
    <section id="checks" className="hairline grid gap-x-16 gap-y-8 border-t py-16 lg:grid-cols-[1fr_2fr] lg:py-20">
      <div>
        <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.01em]">
          What it checks, and what it misses
        </h2>
      </div>
      <div>
        <dl>
          {CHECKS.map((c) => (
            <div
              key={c.title}
              className="hairline grid gap-1 border-b py-5 first:pt-0 sm:grid-cols-[14rem_1fr] sm:gap-6"
            >
              <dt className="font-medium">{c.title}</dt>
              <dd className="leading-6 text-ink-2">{c.body}</dd>
            </div>
          ))}
          <div className="grid gap-1 py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
            <dt className="font-medium">Not covered</dt>
            <dd className="leading-6 text-ink-2">
              Private repos, older commits, and mistakes in your app's logic. A clean result means
              none of these checks found anything, not that the code is safe.
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
