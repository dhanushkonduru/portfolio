"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { CELLS, COLS, Memory, PROBES, ROWS } from "@/lib/memory";
import { Em, Reveal, RiseLines, SectionLabel } from "./ui";

type Stage = "empty" | "learned" | "forgotten" | "attacked";
type Method = "hide" | "unlearn";
type Result = { recovered: number; reference: number };

/** Already in the memory before the visitor arrives. */
const RESIDENTS = ["ADA", "ALAN", "GRACE", "EDSGER", "BARBARA", "DONALD"];
const MAX = 14;

/** Sets a word in the page's own typeface and reads it back as a bitmap. */
function bitmap(text: string, family: string) {
  const c = document.createElement("canvas");
  c.width = COLS;
  c.height = ROWS;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  let px = 21;
  g.font = `600 ${px}px ${family}`;
  const width = g.measureText(text).width;
  if (width > COLS - 6) px *= (COLS - 6) / width;
  g.font = `600 ${px}px ${family}`;
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const m = g.measureText(text);
  const rise = m.actualBoundingBoxAscent;
  const drop = m.actualBoundingBoxDescent;
  g.fillText(text, COLS / 2, (ROWS + rise - drop) / 2);
  const { data } = g.getImageData(0, 0, COLS, ROWS);
  return Float32Array.from({ length: CELLS }, (_, i) => data[i * 4 + 3] / 255);
}

/**
 * The research, small enough to try. A visitor teaches a memory their name,
 * makes it forget in one of two ways, and attacks the result.
 */
export function Lab() {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const memory = useRef<Memory | null>(null);
  const target = useRef<Float32Array>(new Float32Array(CELLS));
  const wake = useRef<() => void>(() => {});
  const [name, setName] = useState("");
  const [taught, setTaught] = useState("");
  const [stage, setStage] = useState<Stage>("empty");
  const [method, setMethod] = useState<Method>("hide");
  const [result, setResult] = useState<Result | null>(null);

  const show = useCallback((v: Float32Array) => {
    target.current = v;
    wake.current();
  }, []);

  const family = () => getComputedStyle(document.body).fontFamily;

  /* The display: one dot per cell. It only draws while something is moving. */
  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext("2d")!;
    const now = new Float32Array(CELLS);
    const lag = Float32Array.from({ length: CELLS }, () => 2.5 + Math.random() * 7);
    const angle = Float32Array.from({ length: CELLS }, () => Math.random() * Math.PI * 2);
    let raf = 0;
    let last = 0;
    let cell = 0;

    const draw = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
      last = t;
      let moving = false;
      g.clearRect(0, 0, el.width, el.height);
      for (let i = 0; i < CELLS; i++) {
        const want = Math.min(1, Math.max(0, target.current[i]));
        const gap = want - now[i];
        if (reduced || Math.abs(gap) < 0.004) now[i] = want;
        else {
          now[i] += gap * (1 - Math.exp(-lag[i] * dt));
          moving = true;
        }
        const v = now[i];
        /* A dot leaves its place while it is changing its mind. */
        const drift = reduced ? 0 : Math.abs(gap) * cell * 5;
        const x = ((i % COLS) + 0.5) * cell + Math.cos(angle[i]) * drift;
        const y = (Math.floor(i / COLS) + 0.5) * cell + Math.sin(angle[i]) * drift;
        g.globalAlpha = 0.09 + v * 0.91;
        g.fillStyle = Math.abs(gap) > 0.12 ? "#c8f53c" : "#f4f3ee";
        g.beginPath();
        g.arc(x, y, cell * (0.16 + v * 0.27), 0, Math.PI * 2);
        g.fill();
      }
      raf = moving ? requestAnimationFrame(draw) : 0;
      if (!moving) last = 0;
    };
    wake.current = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * dpr);
      cell = el.width / COLS;
      el.height = Math.round(cell * ROWS);
      wake.current();
    };
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    fit();

    let live = true;
    document.fonts.ready.then(() => {
      if (!live || memory.current) return;
      memory.current = new Memory(RESIDENTS.map((r) => bitmap(r, family())));
      show(bitmap("your name", family()).map((v) => v * 0.28));
    });
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [reduced, show]);

  const teach = (e: FormEvent) => {
    e.preventDefault();
    const word = name.trim();
    if (!word || !memory.current) return;
    memory.current.learn(bitmap(word, family()));
    show(memory.current.ask());
    setTaught(word);
    setResult(null);
    setStage("learned");
  };

  const forget = (how: Method) => {
    const m = memory.current!;
    m.learn(bitmap(taught, family()));
    if (how === "hide") m.hide();
    else m.unlearn();
    show(m.ask());
    setMethod(how);
    setResult(null);
    setStage("forgotten");
  };

  const attack = () => {
    const { answer, ...scores } = memory.current!.attack();
    show(answer);
    setResult(scores);
    setStage("attacked");
  };

  const pct = (n: number) => `${Math.round(n * 100)}%`;
  const status = {
    empty: "Six names are already stored in this memory. Add yours.",
    learned: `It knows “${taught}” now, spread across the same weights as the other six. Make it forget.`,
    forgotten:
      "Asked directly, it no longer gives your name. That is where most tests stop. Attack it and see.",
    attacked:
      method === "hide"
        ? "Your name came back. It was only hidden: the answer was blocked and the weights never changed."
        : "Nothing of you came back. It answers like a memory that never met you, so this one holds up.",
  }[stage];

  return (
    <section id="lab" className="shell scroll-mt-24 py-28 md:py-40">
      <SectionLabel index="04">Try it</SectionLabel>
      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="t-display max-w-[16ch]">
          <RiseLines
            onView
            lines={[
              "Teach it your name.",
              <>
                Make it <Em>forget.</Em>
              </>,
            ]}
          />
        </h2>
        <Reveal className="t-read max-w-[42ch] text-ink-2">
          My research in one minute. This is a small working memory, running
          in your browser. Hide your name or unlearn it, then attack it to
          find out which one was real.
        </Reveal>
      </div>

      <Reveal className="mt-14 md:mt-20">
        <div className="surface overflow-hidden rounded-[1.75rem]">
          <div className="bg-pit px-4 py-10 sm:px-8 md:px-12 md:py-16">
            <canvas
              ref={canvas}
              className="block w-full"
              style={{ aspectRatio: `${COLS} / ${ROWS}` }}
              role="img"
              aria-label="What the memory answers when it is asked for your name"
            />
          </div>

          <div className="grid gap-8 border-t border-rule-2 p-6 md:p-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <p className="t-read min-h-[5em] max-w-[52ch] text-ink sm:min-h-[3.4em]" role="status">
                {status}
              </p>

              <form onSubmit={teach} className="mt-6 flex flex-wrap gap-3">
                <label htmlFor="lab-name" className="sr-only">
                  Your name
                </label>
                <input
                  id="lab-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={MAX}
                  placeholder="Your name"
                  autoComplete="off"
                  spellCheck={false}
                  className="h-12 min-w-0 flex-1 rounded-full border border-rule-3 bg-void px-5 text-base text-ink placeholder:text-ink-3 sm:max-w-64"
                />
                <button type="submit" disabled={!name.trim()} className="pill pill-solid disabled:opacity-40">
                  Teach it
                </button>
              </form>

              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" disabled={stage === "empty"} onClick={() => forget("hide")} className="pill disabled:opacity-40">
                  Hide it
                </button>
                <button type="button" disabled={stage === "empty"} onClick={() => forget("unlearn")} className="pill disabled:opacity-40">
                  Unlearn it
                </button>
                <button type="button" disabled={stage !== "forgotten"} onClick={attack} className="pill disabled:opacity-40">
                  Attack it
                </button>
              </div>
            </div>

            <dl className="grid grid-cols-2 content-start gap-6 lg:col-span-5 lg:border-l lg:border-rule-2 lg:pl-10">
              <div>
                <dd className={`t-figure ${result && result.recovered > 0.5 ? "text-warn" : "text-accent"}`}>
                  {result ? pct(result.recovered) : "–"}
                </dd>
                <dt className="t-note mt-3">Of your name recovered by the attack</dt>
              </div>
              <div>
                <dd className="t-figure text-ink">
                  {result ? pct(result.reference) : "–"}
                </dd>
                <dt className="t-note mt-3">Same attack on a memory that never saw you</dt>
              </div>
              <p className="t-note col-span-2 border-t border-rule-2 pt-5">
                The attack asks {PROBES} times with damaged keys and averages
                the answers. Your name stays on this page: it is not sent or
                saved.
              </p>
            </dl>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
