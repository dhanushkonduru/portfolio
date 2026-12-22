"use client";

import { motion, useReducedMotion } from "framer-motion";
import { motionTokens } from "@/lib/motion-tokens";

/* ============================================================================
 * PROJECT VISUALS
 *
 * One bespoke diagram per major project, drawn from that project's real
 * measured output or its actual architecture. A screenshot would say less:
 * these show the decision that made the project worth building.
 *
 * Pure inline SVG — no library, no raster assets, sharp at any density,
 * and each one is a few hundred bytes on the wire.
 * ========================================================================= */

/* The diagrams read from the design tokens rather than carrying their own
   palette, so they follow the sheet instead of having to be re-drawn whenever
   the ground changes. Inline SVG resolves CSS custom properties normally. */
const SIGNAL = "var(--color-link)";
const IRIS = "var(--color-accent)";
const AMBER = "var(--color-warn)";
/* Edges and wells are light laid on the ground, not greys cut into it, so
   they hold on the card and on the sheet alike. */
const LINE = "rgb(255 255 255 / 0.17)";
/* Labels on the drawing, and the quieter line that annotates it. */
const INK_MUTE = "var(--color-ink-2)";
const NOTE = "var(--color-ink-3)";

const WELL = "rgb(255 255 255 / 0.05)";
const WELL_SIGNAL =
  "color-mix(in oklab, var(--color-signal) 14%, var(--color-pit))";
const WELL_AMBER =
  "color-mix(in oklab, var(--color-warn) 14%, var(--color-pit))";

function Frame({
  children,
  caption,
  viewBox = "0 0 480 300",
}: {
  children: React.ReactNode;
  caption: string;
  viewBox?: string;
}) {
  return (
    <figure className="w-full">
      {/* A diagram is wide by nature. It takes the whole reading lane, and on
          a phone, where it would shrink its labels below legibility, it
          scrolls in its own track instead. Everywhere else it fits. */}
      <p className="t-note py-3 sm:hidden">Scroll diagram horizontally ↔</p>
      <div
        className="diagram-track"
        data-scroll-ignore
        tabIndex={0}
        role="region"
        aria-label={`${caption}. Scrollable diagram`}
      >
        <svg
          viewBox={viewBox}
          className="block w-full min-w-[34rem] font-medium sm:min-w-0"
          role="img"
          aria-label={caption}
        >
          {children}
        </svg>
      </div>
      <figcaption className="t-note mt-4 flex gap-3 border-t border-white/[0.08] pt-4">
        <span className="mt-[0.62em] h-px w-4 shrink-0 bg-accent" aria-hidden="true" />
        {caption}
      </figcaption>
    </figure>
  );
}

/** A measured bar. It fills from zero the first time it is seen. */
function Bar({
  x,
  y,
  width,
  height = 14,
  fill,
  opacity = 1,
  delay = 0,
}: {
  x: number;
  y: number;
  width: number;
  height?: number;
  fill: string;
  opacity?: number;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={height / 2}
      fill={fill}
      fillOpacity={opacity}
      style={{ originX: 0 }}
      initial={reduced ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: motionTokens.duration.reveal,
        ease: motionTokens.easing.out,
        delay,
      }}
    />
  );
}

/* ---------------------------------------------------------------- unlearning */

/** Real numbers from the study, ten seeds, mean. The oracle bar is the point. */
function UnlearningChart() {
  const rows = [
    { label: "Gradient Difference", value: 85, tone: AMBER },
    { label: "Gradient Ascent", value: 79, tone: AMBER },
    { label: "NPO", value: 67, tone: AMBER },
    { label: "Retrained oracle", value: 2, tone: SIGNAL },
  ];

  const X = 168;
  const W = 272;

  return (
    <Frame
      viewBox="0 0 480 260"
      caption="Deleted values recovered by a relearning attack · 10 seeds, mean"
    >
      <text x="24" y="30" fill={NOTE} fontSize="11.5" fontWeight="400">
        Recovered after &quot;forgetting&quot;
      </text>

      {rows.map((r, i) => {
        const y = 62 + i * 44;
        return (
          <g key={r.label}>
            <text
              x={X - 12}
              y={y + 11}
              fill={r.tone === SIGNAL ? SIGNAL : INK_MUTE}
              fontSize="13"
              textAnchor="end"
            >
              {r.label}
            </text>
            <rect x={X} y={y} width={W} height="14" fill={WELL} rx="7" />
            <Bar
              x={X}
              y={y}
              width={(r.value / 100) * W}
              fill={r.tone}
              opacity={r.tone === SIGNAL ? 0.95 : 0.5}
              delay={i * motionTokens.stagger}
            />
            <text
              x={X + (r.value / 100) * W + 8}
              y={y + 11}
              fill={r.tone}
              fontSize="12"
              className="font-mono"
            >
              {r.value}%
            </text>
          </g>
        );
      })}

      <line
        x1={X}
        y1="52"
        x2={X}
        y2="238"
        stroke={LINE}
        strokeDasharray="2 3"
      />
      <text x="24" y="243" fill={NOTE} fontSize="11.5" fontWeight="400">
        A loss curve reports none of this.
      </text>
    </Frame>
  );
}

/* ---------------------------------------------------------------------- RAG */

function RagPipeline() {
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    accent = false,
  ) => (
    <g key={`${label}-${x}-${y}`}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="8"
        fill={accent ? WELL_SIGNAL : WELL}
        stroke={accent ? SIGNAL : LINE}
        strokeOpacity={accent ? 0.6 : 1}
      />
      <text
        x={x + w / 2}
        y={y + h / 2 + 3.5}
        fill={accent ? SIGNAL : INK_MUTE}
        fontSize="11.5"
        textAnchor="middle"
      >
        {label}
      </text>
    </g>
  );

  const arrow = (x1: number, y1: number, x2: number, y2: number) => (
    <path
      key={`${x1}-${y1}-${x2}-${y2}`}
      d={`M${x1} ${y1} L${x2} ${y2}`}
      stroke={LINE}
      strokeWidth="1"
      markerEnd="url(#head)"
    />
  );

  return (
    <Frame
      viewBox="0 0 480 260"
      caption="Hybrid retrieval → rerank → compress → cited answer"
    >
      <defs>
        <marker
          id="head"
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0 0 L6 3 L0 6 z" fill={LINE} />
        </marker>
      </defs>

      {box(20, 108, 62, 30, "Question")}

      {arrow(84, 123, 106, 108)}
      {arrow(84, 123, 106, 140)}

      {box(108, 82, 78, 28, "Dense · vectors")}
      {box(108, 126, 78, 28, "BM25 · exact")}

      <text
        x="147"
        y="70"
        fill={NOTE}
        fontSize="11"
        fontWeight="400"
        textAnchor="middle"
      >
        Tickers and figures rank
      </text>
      <text
        x="147"
        y="173"
        fill={NOTE}
        fontSize="11"
        fontWeight="400"
        textAnchor="middle"
      >
        poorly under vectors alone
      </text>

      {arrow(188, 96, 210, 114)}
      {arrow(188, 140, 210, 122)}

      {box(212, 104, 74, 28, "Cross-encoder")}
      {arrow(288, 118, 306, 118)}
      {box(308, 104, 68, 28, "Compress", true)}
      {arrow(378, 118, 396, 118)}
      {box(398, 96, 62, 44, "Answer + cites", true)}

      <text x="342" y="150" fill={AMBER} fontSize="11" textAnchor="middle">
        −40% tokens
      </text>

      <g>
        <text x="20" y="216" fill={NOTE} fontSize="11.5" fontWeight="400">
          Faithfulness · 50-question RAGAS set
        </text>
        <rect x="20" y="228" width="180" height="8" rx="4" fill={WELL} />
        <Bar
          x={20}
          y={228}
          width={180 * 0.71}
          height={8}
          fill={AMBER}
          opacity={0.5}
        />
        <text
          x="210"
          y="235"
          fill={INK_MUTE}
          fontSize="11"
          className="font-mono"
        >
          0.71
        </text>
        <text x="248" y="235" fill={INK_MUTE} fontSize="11">
          →
        </text>
        <rect x="268" y="228" width="180" height="8" rx="4" fill={WELL} />
        <Bar
          x={268}
          y={228}
          width={180 * 0.89}
          height={8}
          fill={SIGNAL}
          opacity={0.95}
          delay={motionTokens.stagger * 2}
        />
        <text
          x="454"
          y="235"
          fill={SIGNAL}
          fontSize="11"
          className="font-mono"
          textAnchor="end"
        >
          0.89
        </text>
      </g>
    </Frame>
  );
}

/* ----------------------------------------------------------------- the gate */

function VerificationGate() {
  return (
    <Frame
      viewBox="0 0 480 260"
      caption="Verification is a precondition, not a report you read afterwards"
    >
      <defs>
        <marker
          id="h2"
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0 0 L6 3 L0 6 z" fill={LINE} />
        </marker>
      </defs>

      <rect
        x="20"
        y="106"
        width="86"
        height="34"
        rx="8"
        fill={WELL}
        stroke={LINE}
      />
      <text x="63" y="127" fill={INK_MUTE} fontSize="11.5" textAnchor="middle">
        Erasure request
      </text>

      <path d="M108 123 L128 123" stroke={LINE} markerEnd="url(#h2)" />

      <rect
        x="130"
        y="96"
        width="86"
        height="54"
        rx="8"
        fill={WELL}
        stroke={LINE}
      />
      <text x="173" y="116" fill={INK_MUTE} fontSize="11.5" textAnchor="middle">
        Provenance
      </text>
      <text x="173" y="130" fill={INK_MUTE} fontSize="10.5" textAnchor="middle">
        lookup, not search
      </text>
      <text x="173" y="143" fill={INK_MUTE} fontSize="10.5" textAnchor="middle">
        exact target set
      </text>

      <path d="M218 123 L238 123" stroke={LINE} markerEnd="url(#h2)" />

      <rect
        x="240"
        y="88"
        width="86"
        height="70"
        rx="8"
        fill={WELL}
        stroke={LINE}
      />
      <text x="283" y="107" fill={INK_MUTE} fontSize="11.5" textAnchor="middle">
        Unlearn
      </text>
      <text x="283" y="122" fill={INK_MUTE} fontSize="10.5" textAnchor="middle">
        behavioural audit
      </text>
      <text x="283" y="135" fill={INK_MUTE} fontSize="10.5" textAnchor="middle">
        relearning attack
      </text>
      <text x="283" y="148" fill={INK_MUTE} fontSize="10.5" textAnchor="middle">
        membership inference
      </text>

      <path d="M328 123 L348 123" stroke={LINE} markerEnd="url(#h2)" />

      {/* The gate */}
      <g>
        <rect
          x="350"
          y="80"
          width="14"
          height="86"
          rx="2"
          fill={SIGNAL}
          fillOpacity="0.12"
          stroke={SIGNAL}
          strokeOpacity="0.5"
        />
        <text
          x="357"
          y="72"
          fill={SIGNAL}
          fontSize="11"
          textAnchor="middle"
        >
          Gate
        </text>
      </g>

      <path
        d="M366 104 L390 92"
        stroke={SIGNAL}
        strokeOpacity="0.55"
        markerEnd="url(#h2)"
      />
      <path
        d="M366 142 L390 154"
        stroke={AMBER}
        strokeOpacity="0.45"
        strokeDasharray="3 3"
      />

      <rect
        x="392"
        y="76"
        width="68"
        height="30"
        rx="8"
        fill={WELL_SIGNAL}
        stroke={SIGNAL}
        strokeOpacity="0.5"
      />
      <text x="426" y="95" fill={SIGNAL} fontSize="11.5" textAnchor="middle">
        Deploy
      </text>

      <rect
        x="392"
        y="140"
        width="68"
        height="30"
        rx="8"
        fill={WELL_AMBER}
        stroke={AMBER}
        strokeOpacity="0.4"
      />
      <text x="426" y="159" fill={AMBER} fontSize="11.5" textAnchor="middle">
        Withheld
      </text>

      <text x="20" y="212" fill={NOTE} fontSize="11.5" fontWeight="400">
        Fleet monitoring never pauses · update ~12× faster than retraining
      </text>
      <line
        x1="20"
        y1="224"
        x2="460"
        y2="224"
        stroke={LINE}
        strokeDasharray="2 3"
      />
      <text x="20" y="242" fill={AMBER} fontSize="11">
        Feasibility check refuses the request outright when the target set is
        indistinguishable.
      </text>
    </Frame>
  );
}

/* ------------------------------------------------------------- agent graph */

function AgentGraph() {
  const agents = [
    { x: 150, y: 62, label: "Data gatherer" },
    { x: 268, y: 62, label: "Fundamental" },
    { x: 326, y: 128, label: "Sentiment" },
    { x: 268, y: 194, label: "Risk" },
    { x: 150, y: 194, label: "Report writer" },
  ];

  return (
    <Frame
      viewBox="0 0 480 260"
      caption="Five agents over one typed state graph, with checkpointed resume"
    >
      <circle
        cx="228"
        cy="128"
        r="40"
        fill={WELL_SIGNAL}
        stroke={SIGNAL}
        strokeOpacity="0.4"
      />
      <text x="228" y="124" fill={SIGNAL} fontSize="11.5" textAnchor="middle">
        Pydantic
      </text>
      <text x="228" y="137" fill={SIGNAL} fontSize="11.5" textAnchor="middle">
        state
      </text>

      {agents.map((a) => (
        <g key={a.label}>
          <line
            x1="228"
            y1="128"
            x2={a.x}
            y2={a.y}
            stroke={LINE}
            strokeDasharray="2 3"
          />
          <rect
            x={a.x - 44}
            y={a.y - 13}
            width="88"
            height="26"
            rx="13"
            fill={WELL}
            stroke={LINE}
          />
          <text
            x={a.x}
            y={a.y + 3.5}
            fill={INK_MUTE}
            fontSize="11"
            textAnchor="middle"
          >
            {a.label}
          </text>
        </g>
      ))}

      <g>
        <rect
          x="20"
          y="106"
          width="14"
          height="44"
          rx="2"
          fill={WELL}
          stroke={AMBER}
          strokeOpacity="0.4"
        />
        <text
          x="27"
          y="98"
          fill={AMBER}
          fontSize="11"
          textAnchor="middle"
        >
          Ckpt
        </text>
        <path
          d="M36 128 L60 128"
          stroke={AMBER}
          strokeOpacity="0.4"
          strokeDasharray="3 3"
        />
      </g>

      <text x="20" y="238" fill={NOTE} fontSize="11.5" fontWeight="400">
        A run that fails halfway resumes from the last good state.
      </text>
    </Frame>
  );
}

/* ------------------------------------------------------- walk-forward split */

function WalkForward() {
  const folds = [0, 1, 2, 3];
  const W = 400;
  const X = 56;

  return (
    <Frame
      viewBox="0 0 480 260"
      caption="Expanding-window validation · random k-fold leaks the future"
    >
      <text x="20" y="28" fill={NOTE} fontSize="11.5" fontWeight="400">
        Time →
      </text>

      {folds.map((f) => {
        const y = 48 + f * 40;
        const trainW = W * (0.28 + f * 0.16);
        return (
          <g key={f}>
            <text
              x={X - 10}
              y={y + 11}
              fill={INK_MUTE}
              fontSize="11"
              textAnchor="end"
              className="font-mono"
            >
              {f + 1}
            </text>
            <rect x={X} y={y} width={W} height="14" rx="7" fill={WELL} />
            <Bar
              x={X}
              y={y}
              width={trainW}
              fill={SIGNAL}
              opacity={0.6}
              delay={f * motionTokens.stagger}
            />
            <Bar
              x={X + trainW + 3}
              y={y}
              width={W * 0.14}
              fill={AMBER}
              opacity={0.65}
              delay={f * motionTokens.stagger + 0.25}
            />
          </g>
        );
      })}

      <g transform="translate(56, 218)">
        <rect width="11" height="11" rx="5.5" fill={SIGNAL} fillOpacity="0.6" />
        <text x="18" y="9" fill={INK_MUTE} fontSize="11.5">
          Train
        </text>
        <rect
          x="70"
          width="11"
          height="11"
          rx="5.5"
          fill={AMBER}
          fillOpacity="0.65"
        />
        <text x="88" y="9" fill={INK_MUTE} fontSize="11.5">
          Validate, always after
        </text>
      </g>

      <text x="20" y="245" fill={NOTE} fontSize="11.5" fontWeight="400">
        Nothing after the validation window ever enters training.
      </text>
    </Frame>
  );
}

/* ---------------------------------------------------------------- geospatial */

function GeoStack() {
  const layers = [
    { label: "Candidate sites", tone: SIGNAL },
    { label: "AHP suitability", tone: LINE },
    { label: "CA-ANN growth 2030/35", tone: AMBER },
    { label: "Road network · 59,081 edges", tone: LINE },
    { label: "Built-up · Landsat 8/9", tone: LINE },
  ];

  return (
    <Frame
      viewBox="0 0 480 280"
      caption="Five raster layers, two validation gates, one ranking"
    >
      {layers.map((l, i) => {
        const y = 34 + i * 42;
        return (
          <g key={l.label}>
            <path
              d={`M110 ${y} L330 ${y - 22} L430 ${y + 6} L210 ${y + 28} Z`}
              fill={l.tone === LINE ? WELL : l.tone}
              fillOpacity={l.tone === LINE ? 1 : 0.18}
              stroke={l.tone}
              strokeOpacity={l.tone === LINE ? 1 : 0.55}
            />
            <text
              x="98"
              y={y + 8}
              fill={l.tone === LINE ? INK_MUTE : l.tone}
              fontSize="11"
              textAnchor="end"
            >
              {l.label}
            </text>
          </g>
        );
      })}

      <text x="20" y="266" fill={NOTE} fontSize="11.5" fontWeight="400">
        Hindcast against a withheld epoch · run with and without the growth
        criterion.
      </text>
    </Frame>
  );
}

/* -------------------------------------------------------------- hydrolocate */

/** The July 2020 blockage as the meters saw it: water held back upstream,
    missing downstream, each seven sigma away from the healthy twin. */
function BlockedPipe() {
  return (
    <Frame
      viewBox="0 0 480 290"
      caption="The documented 2020 blockage, as the two nearest meters read it"
    >
      <text x="20" y="26" fill={INK_MUTE} fontSize="12">
        Level against the healthy twin
      </text>

      <line x1="20" y1="104" x2="460" y2="104" stroke={LINE} strokeDasharray="3 5" />
      <text x="240" y="96" fill={NOTE} fontSize="11" textAnchor="middle">
        healthy twin
      </text>

      <rect x="96" y="54" width="48" height="50" rx="4" fill={WELL_AMBER} stroke={AMBER} />
      <text x="120" y="46" fill={AMBER} fontSize="15" textAnchor="middle">
        +7σ
      </text>
      <rect x="336" y="104" width="48" height="50" rx="4" fill={WELL_AMBER} stroke={AMBER} />
      <text x="360" y="172" fill={AMBER} fontSize="15" textAnchor="middle">
        −7σ
      </text>

      <line x1="120" y1="104" x2="120" y2="200" stroke={LINE} />
      <line x1="360" y1="180" x2="360" y2="200" stroke={LINE} />

      <rect x="20" y="200" width="440" height="36" rx="18" fill={WELL} stroke={LINE} />
      <path d="M38 208 H232 V234 H38 A16 13 0 0 1 38 208" fill="rgb(255 255 255 / 0.2)" />
      <path d="M252 229 H452 L446 234 H252 Z" fill="rgb(255 255 255 / 0.2)" />
      <rect x="230" y="202" width="24" height="32" rx="5" fill={SIGNAL} />

      <text x="120" y="262" fill={INK_MUTE} fontSize="12" textAnchor="middle">
        Upstream meter
      </text>
      <text x="242" y="262" fill={SIGNAL} fontSize="12" textAnchor="middle">
        Blockage
      </text>
      <text x="360" y="262" fill={INK_MUTE} fontSize="12" textAnchor="middle">
        Downstream meter
      </text>
    </Frame>
  );
}

/* ------------------------------------------------------------------ router */

const VISUALS: Record<string, () => React.JSX.Element> = {
  "beyond-the-loss-curve": UnlearningChart,
  "financial-rag": RagPipeline,
  hydrolocate: BlockedPipe,
  aeroforge: VerificationGate,
  "investment-research": AgentGraph,
  "portfolio-ml": WalkForward,
  "hospital-siting": GeoStack,
};

export function ProjectVisual({ id }: { id: string }) {
  const Visual = VISUALS[id];
  if (!Visual) return null;
  return <Visual />;
}

export function hasVisual(id: string) {
  return id in VISUALS;
}
