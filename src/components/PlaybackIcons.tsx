const iconTransition =
  "origin-center transition-[opacity,scale,filter] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none";

export function PlayPauseIcon({ playing }: { playing: boolean }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0 overflow-visible">
      <g className={`${iconTransition} ${playing ? "scale-25 opacity-0 blur-[4px]" : "scale-100 opacity-100 blur-none"}`}>
        <path d="m9 5 11 7-11 7V5Z" />
      </g>
      <g className={`${iconTransition} ${playing ? "scale-100 opacity-100 blur-none" : "scale-25 opacity-0 blur-[4px]"}`}>
        <path d="M9 5v14M15 5v14" />
      </g>
    </svg>
  );
}

export function StepIcon({ direction }: { direction: "backward" | "forward" }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0">
      <g transform={direction === "backward" ? "translate(24 0) scale(-1 1)" : undefined}>
        <path d="m6 5 10 7-10 7V5ZM20 5v14" />
      </g>
    </svg>
  );
}
