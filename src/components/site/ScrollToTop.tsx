import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Scroll back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`group fixed right-4 z-40 flex items-center gap-2 rounded-full bg-navy text-navy-foreground shadow-plaque ring-1 ring-black/5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:right-7 ${
        visible
          ? "bottom-[4.75rem] opacity-100 sm:bottom-[6.25rem]"
          : "pointer-events-none bottom-4 translate-y-3 opacity-0 sm:bottom-7"
      }`}
    >
      <span className="hidden text-xs font-semibold tracking-wide sm:block">
        Back to top
      </span>
      <span className="grid size-12 place-items-center rounded-full transition-transform duration-300 group-hover:-translate-y-0.5 group-active:translate-y-0 sm:size-12">
        <ArrowUp className="size-5" />
      </span>
    </button>
  );
}
