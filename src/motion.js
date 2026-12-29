// Attach DOM effects after React has matched the pre-rendered page.
export function mountPageMotion() {
  const hero = document.querySelector(".hero-visual .photo img");
  const progress = document.querySelector("header .progress");
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  function scroll() {
    const total = document.documentElement.scrollHeight - innerHeight;
    const ratio = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
    progress.style.transform = "scaleX(" + ratio + ")";
    if (hero)
      hero.style.transform = reduced.matches
        ? ""
        : "scale(1.1) translateY(" + Math.min(scrollY * 0.04, 20) + "px)";
  }
  scroll();
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", scroll);
  const resize = new ResizeObserver(scroll);
  resize.observe(document.body);
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("seen");
          observer.unobserve(e.target);
        }
      }),
    { threshold: 0.03 },
  );
  const frame = requestAnimationFrame(() =>
    document
      .querySelectorAll(".reveal")
      .forEach((section) => observer.observe(section)),
  );

  reduced.addEventListener("change", scroll);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("resize", scroll);
    reduced.removeEventListener("change", scroll);
  };
}
