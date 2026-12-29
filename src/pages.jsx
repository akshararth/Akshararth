import React, { useContext, useState, useRef } from "react";
import {
  Context,
  Icon,
  Button,
  Section,
  Photo,
  H1,
  Blocks,
  Question,
  Call,
  num,
} from "./ui.jsx";
import { imageFor } from "./photos.js";
export function Home() {
  const {
    page: { sections: s },
    directory,
    faq,
  } = useContext(Context);
  const [intro, practices, tasks, example, why, trade, closing] = s;
  return (
    <>
      <Section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="heading">
              <div className="eyebrow">AKSHARARTH FINANCIAL ADVISORY</div>
              <H1 title={intro.title} />
              <Blocks blocks={[intro.blocks[0]]} />
            </div>
            <div className="actions">
              {intro.blocks[1].links.map((l, i) => (
                <Button
                  key={l.id}
                  href={l.id === 42 ? l.href + "#enquiry" : l.href}
                  outline={i > 0}
                >
                  {l.label}
                </Button>
              ))}
            </div>
            <div className="practice-links">
              <a href="/loans/">
                Finance products
                <Icon size={16} />
              </a>
              <a href="/subsidies-incentives/">
                Subsidies &amp; incentives
                <Icon size={16} />
              </a>
            </div>
          </div>
          <div className="hero-visual">
            <Photo name="towers" hero />

            <div className="journey-float">
              <small>EXPLORE FINANCE</small>
              {[15, 11, 22].map((id, i) => {
                const p = directory.find((p) => p.id === id);
                return (
                  <div key={id}>
                    <a href={p.path}>
                      <span>{num(i + 1)}</span>
                      {p.label}
                      <Icon />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Section>
      <Section id="services" className="blue practices">
        <h2>{practices.title}</h2>
        <div className="pair">
          {practices.groups.map((g, i) => (
            <article key={g.title} className="practice">
              <Icon
                name={
                  ["layers", "building", "chart", "export", "import", "globe"][
                    i
                  ]
                }
                size={31}
              />
              <h3>{g.title}</h3>
              <Blocks blocks={g.blocks} />
            </article>
          ))}
        </div>
      </Section>
      <Section className="tasks">
        <div className="split">
          <div>
            <div className="eyebrow">FIND A FACILITY</div>
            <h2>{tasks.title}</h2>
          </div>
          <div className="task-list">
            {tasks.blocks[0].list.map(([l]) => (
              <a href={l.href} key={l.href}>
                {l.label}
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </Section>
      <Section className="example">
        <div className="split">
          <Photo name="machinery" />
          <div>
            <div className="eyebrow">SUBSIDY &amp; INCENTIVE DESK</div>
            <h2>{example.title}</h2>
            <Blocks blocks={example.blocks} />
          </div>
        </div>
      </Section>
      <Section className="blue trade-feature">
        <div className="split">
          <h2>{trade.title}</h2>
          <Blocks blocks={trade.blocks} />
        </div>
      </Section>
      <Section className="home-why">
        <div className="split">
          <div>
            <div className="eyebrow">OUR APPROACH</div>
            <h2>{why.title}</h2>
          </div>
          <Blocks blocks={why.blocks} />
        </div>
      </Section>
      <Section className="home-questions" id="faq">
        <div className="split">
          <div>
            <h2>FAQs</h2>
            <a className="text-link" href="/faqs/">
              All questions
              <Icon size={17} />
            </a>
          </div>
          <div className="questions">
            {faq.map((item) => (
              <Question section={item} key={item.title} />
            ))}
          </div>
        </div>
      </Section>
      <Section className="invite blue">
        <div className="heading">
          <h2>{closing.title}</h2>
          <Blocks blocks={closing.blocks} />
        </div>
        <Call />
      </Section>
    </>
  );
}

export function Opening() {
  const { page, directory } = useContext(Context);
  const parent = directory.find((p) => p.menu === page.menu);
  const intro = page.sections[0];
  const compact = [41, 42, 45].includes(page.id);
  return (
    <Section className={"opening page-opening" + (compact ? " compact" : "")}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <Icon name="right" size={14} />
        {parent.id !== page.id && (
          <>
            <a href={parent.path}>{parent.menu}</a>
            <Icon name="right" size={14} />
          </>
        )}
        <span aria-current="page">{page.label}</span>
      </nav>
      <div className={compact ? "" : "intro-grid"}>
        <div className="heading">
          {page.id === 43 && (
            <div className="eyebrow">
              AKSHARARTH SUBSIDY &amp; INCENTIVE DESK
            </div>
          )}
          {page.previous && (
            <p className="legacy-note">
              <strong>{page.previous}</strong> is no longer listed as a
              standalone service. Contact our team to check availability.
            </p>
          )}
          <H1 title={intro.title} />
          <Blocks blocks={intro.blocks} />
          {page.action && <Call />}
          {page.id === 42 && (
            <div className="form-shortcut">
              <Button href="#enquiry">{page.form.title}</Button>
            </div>
          )}
        </div>
        {!compact && <Photo name={imageFor(page.id)} hero />}
      </div>
    </Section>
  );
}

function GuideCards({ items }) {
  return (
    <div className="pair">
      {items.map((s, i) => (
        <article key={s.title} className="guide card">
          <Photo name={i ? "warehouse" : "machinery"} />
          <div>
            <h2>{s.title}</h2>
            <Blocks blocks={s.blocks} />
            <a
              className="text-link"
              href={
                i
                  ? "/guides/export-order-finance/"
                  : "/guides/working-capital-vs-term-loan/"
              }
            >
              {i ? "Export order example" : "Working capital vs term loan"}
              <Icon />
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
function SubSections({ items }) {
  return (
    <div className="cards">
      {items.map((g, i) => (
        <article key={g.title} className="card">
          <Icon
            name={
              ["building", "layers", "check", "chart", "search", "people"][
                i % 6
              ]
            }
            size={27}
          />
          <h3>{g.title}</h3>
          <Blocks blocks={g.blocks} />
        </article>
      ))}
    </div>
  );
}
function Next({ section }) {
  return (
    <Section className="next">
      <h2>{section.title}</h2>
      <Blocks blocks={section.blocks} />
    </Section>
  );
}
function ChapterNav({ sections }) {
  const { ready } = useContext(Context);
  const [expanded, setExpanded] = useState(false);
  const [current, setCurrent] = useState(-1);
  React.useEffect(() => {
    const chapters = Array.from(document.querySelectorAll(".chapter"));
    function update() {
      const offset =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop,
        ) + 24;
      const active = chapters.findIndex((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= offset && rect.bottom > offset;
      });
      setCurrent(active);
    }
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <aside>
      <nav aria-label="On this page">
        {ready && (
          <button
            className="chapter-toggle"
            type="button"
            aria-expanded={expanded}
            aria-controls="chapter-links"
            onClick={() => setExpanded(!expanded)}
          >
            On this page <Icon name={expanded ? "minus" : "plus"} />
          </button>
        )}
        <div id="chapter-links">
          <div className="eyebrow">On this page</div>
          {sections.map((s, i) => (
            <a
              href={"#section-" + (i + 1)}
              key={s.title}
              aria-current={current === i ? "location" : undefined}
              onClick={() => setExpanded(false)}
            >
              {s.title}
            </a>
          ))}
        </div>
      </nav>
    </aside>
  );
}
export function Article() {
  const { page } = useContext(Context);
  const rest = page.sections.slice(1);
  const next = rest.at(-1).title === "Explore next" ? rest.pop() : null;
  const guides = page.id === 38 ? rest.splice(0, 2) : null;
  return (
    <>
      {guides && (
        <Section className="catalog">
          <GuideCards items={guides} />
        </Section>
      )}
      <div className="wrap reading">
        {rest.length > 2 && <ChapterNav sections={rest} />}
        <div className="chapters">
          {rest.map((s, i) => (
            <section
              className="chapter reveal"
              id={"section-" + (i + 1)}
              key={s.title}
            >
              <h2>{s.title}</h2>
              {page.id === 9 && i === 0 ? (
                <div className="choices">
                  {s.blocks[0].list.map((items, j) => (
                    <div
                      key={j}
                      className={
                        items.filter((item) => item.href).length === 1
                          ? "single-choice"
                          : undefined
                      }
                    >
                      <Icon name="arrow" />
                      <Blocks blocks={[{ text: items }]} />
                    </div>
                  ))}
                </div>
              ) : (
                <Blocks blocks={s.blocks} />
              )}
              {s.groups.length > 0 &&
                (page.id === 38 ? (
                  <div className="questions">
                    {s.groups.map((q) => (
                      <Question key={q.title} section={q} />
                    ))}
                  </div>
                ) : page.id === 44 && i === 1 ? (
                  <ClientVoices stories={s.groups} />
                ) : (
                  <SubSections items={s.groups} />
                ))}
            </section>
          ))}
        </div>
      </div>
      {next && <Next section={next} />}
    </>
  );
}

function ClientVoices({ stories }) {
  const [current, choose] = useState(0);
  const { ready } = useContext(Context);
  const move = (delta) =>
    choose((n) => (n + delta + stories.length) % stories.length);
  return (
    <div className="voices">
      <div className="voices-controls" hidden={!ready}>
        <button
          type="button"
          aria-label="Previous example"
          onClick={() => move(-1)}
        >
          <Icon name="left" />
        </button>
        <span>
          {num(current + 1)} / {stories.length}
        </span>
        <button type="button" aria-label="Next example" onClick={() => move(1)}>
          <Icon name="right" />
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {stories.map((story, i) => (
          <figure key={story.title} hidden={ready && current !== i}>
            <figcaption>
              Illustrative example {num(i + 1)} · {story.blocks[0].text}
            </figcaption>
            <h3>{story.title}</h3>
            <blockquote>{story.blocks[1].text}</blockquote>
            <Blocks blocks={[story.blocks[2]]} />
          </figure>
        ))}
      </div>
    </div>
  );
}
export function FAQ() {
  const {
    page: { sections: s },
  } = useContext(Context);
  return (
    <>
      {s.slice(1, -1).map((section) => (
        <Section key={section.title} className="q-section">
          <div className="split">
            <h2>{section.title}</h2>
            <div className="questions">
              {section.groups.map((q) => (
                <Question section={q} key={q.title} />
              ))}
            </div>
          </div>
        </Section>
      ))}
      <Next section={s.at(-1)} />
    </>
  );
}
export function Process() {
  const { page, ready } = useContext(Context);
  const steps = page.sections.slice(1),
    rail = useRef(null);
  const [index, setIndex] = useState(0);
  // The first and last cards sit flush with the rail. The rest snap to the centre.
  function snapOffset(el, child) {
    const centre = child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2;
    return Math.max(0, Math.min(el.scrollWidth - el.clientWidth, centre));
  }
  function syncStep() {
    const el = rail.current;
    const distances = Array.from(el.children, (child) =>
      Math.abs(snapOffset(el, child) - el.scrollLeft),
    );
    setIndex(distances.indexOf(Math.min(...distances)));
  }
  React.useEffect(() => {
    const observer = new ResizeObserver(syncStep);
    observer.observe(rail.current);
    observer.observe(rail.current.firstElementChild);
    return () => observer.disconnect();
  }, []);
  function go(i) {
    const el = rail.current;
    if (el.getBoundingClientRect().top < 74)
      el.scrollIntoView({ block: "start", inline: "nearest" });
    el.scrollTo({ left: snapOffset(el, el.children[i]) });
  }
  return (
    <Section className="process">
      <div className="rail-controls" hidden={!ready}>
        <span aria-live="polite" aria-atomic="true">
          {num(index + 1)} / {num(steps.length)}
        </span>
        <button
          type="button"
          disabled={!index}
          aria-label="Previous step"
          onClick={() => go(index - 1)}
        >
          <Icon name="left" />
        </button>
        <button
          type="button"
          disabled={index === steps.length - 1}
          aria-label="Next step"
          onClick={() => go(index + 1)}
        >
          <Icon name="right" />
        </button>
      </div>
      <div
        className={ready ? "steps" : "steps basic-steps"}
        ref={rail}
        onScroll={syncStep}
      >
        {steps.map((s, i) => (
          <article
            key={s.title}
            className={"card step" + (index === i ? " selected" : "")}
          >
            <div className="step-top">
              <span>{num(i + 1)}</span>
              <Icon
                name={
                  [
                    "search",
                    "chart",
                    "layers",
                    "check",
                    "building",
                    "export",
                    "people",
                    "check",
                    "copy",
                    "import",
                  ][i]
                }
                size={28}
              />
            </div>
            <h2>{s.title.replace(/^\d+\. /, "")}</h2>
            <Blocks blocks={s.blocks} />
          </article>
        ))}
      </div>
      <div className="step-dots" hidden={!ready}>
        {steps.map((s, i) => (
          <button
            type="button"
            aria-label={s.title}
            aria-current={index === i ? "step" : undefined}
            key={s.title}
            className={index === i ? "active" : ""}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </Section>
  );
}
