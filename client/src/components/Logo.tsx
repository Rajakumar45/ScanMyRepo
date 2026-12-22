/** A line of code with its secret blacked out. */
export default function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-[17px] font-semibold leading-none">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
        <rect x="1" y="3" width="12" height="2" />
        <rect x="1" y="8" width="18" height="5" />
        <rect x="1" y="16" width="8" height="2" />
      </svg>
      ScanMyRepo
    </span>
  );
}
