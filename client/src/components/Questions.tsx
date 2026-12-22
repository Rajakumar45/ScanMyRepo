import { ChevronDown } from "lucide-react";

const QUESTIONS = [
  {
    q: "Do you keep my code?",
    a: "No. The repo is downloaded into memory for the scan and dropped when it finishes. There's no database behind this site.",
  },
  {
    q: "Can it scan a private repo?",
    a: "Not yet. It only reads what anyone can already see on GitHub.",
  },
  {
    q: "Why does my report say packages weren't checked?",
    a: "Looking up a vulnerability needs a version number. A line like Flask>=3.0 could mean many versions, so it's skipped. Write Flask==3.0.0 and it will be checked.",
  },
  {
    q: "It found a key I already deleted. Why?",
    a: "Only the current files are read, so the key is still in one of them. Even after you delete it, it stays in your older commits, so always replace the key itself.",
  },
  {
    q: "Is a green result proof that my code is safe?",
    a: "No. It means these checks found nothing. They can't see mistakes in how your app works, such as a page that forgets to check who is logged in.",
  },
];

export default function Questions() {
  return (
    <section className="hairline grid gap-x-16 gap-y-8 border-t py-16 lg:grid-cols-[1fr_2fr] lg:py-20">
      <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.01em]">Questions</h2>
      <div>
        {QUESTIONS.map((item) => (
          <details key={item.q} className="hairline group border-b first:-mt-4 last:border-b-0">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDown
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
                className="shrink-0 text-ink-3 transition-transform duration-150 ease-out group-open:rotate-180"
              />
            </summary>
            <p className="max-w-[40rem] pb-5 leading-6 text-ink-2">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
