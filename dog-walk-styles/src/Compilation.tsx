import React from "react";
import {
  AbsoluteFill,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { GRID, STYLES, Style, clipFor } from "./styles";

export const FPS = 30;
const INTRO = 18; // title + list slide in before the first clip
const PER_CLIP = 36; // ~1.2 s per style
const WIPE = 8; // horizontal wipe length (frames)
const LIST_END = INTRO + PER_CLIP * STYLES.length;
const GRID_LEN = 150; // 5 s closing grid
export const TOTAL_FRAMES = LIST_END + GRID_LEN;

const FONT = "'Inter', 'Helvetica Neue', Arial, sans-serif";
const ACCENT = "#d97757";

/** Real clip if present in public/clips, otherwise a themed placeholder. */
const Clip: React.FC<{ style: Style; index: number; startFromSec?: number }> = ({
  style,
  index,
  startFromSec = 1,
}) => {
  const file = clipFor(style);
  if (file) {
    return (
      <OffthreadVideo
        src={staticFile(`clips/${file}`)}
        startFrom={Math.round(startFromSec * FPS)}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    );
  }
  return <Placeholder style={style} index={index} />;
};

const Placeholder: React.FC<{ style: Style; index: number }> = ({ style, index }) => {
  const frame = useCurrentFrame();
  const [a, b] = style.colors;
  const shift = (frame * 6) % 200;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${a} 0%, ${a} 55%, ${b} 100%)`,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT,
      }}
    >
      {/* scrolling path stripes so the placeholder reads as "moving" */}
      <AbsoluteFill
        style={{
          top: "79%",
          background: `repeating-linear-gradient(90deg, rgba(0,0,0,.12) 0 100px, transparent 100px 200px)`,
          backgroundPositionX: -shift,
        }}
      />
      <div
        style={{
          color: "#fff",
          textShadow: "0 4px 24px rgba(0,0,0,.45)",
          textAlign: "center",
          lineHeight: 1,
        }}
      >
        <div style={{ fontSize: 140, fontWeight: 800 }}>{index + 1}</div>
        <div style={{ fontSize: 44, fontWeight: 700, marginTop: 16 }}>{style.name}</div>
        <div style={{ fontSize: 22, opacity: 0.8, marginTop: 14 }}>
          public/clips/{style.slug}.mp4
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 150,
        left: 70,
        right: 70,
        fontFamily: FONT,
        color: "#fff",
        fontSize: 92,
        fontWeight: 800,
        lineHeight: 1.02,
        letterSpacing: -2,
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px)`,
      }}
    >
      10 Claude
      <br />
      <span style={{ color: ACCENT }}>Animation</span> styles
    </div>
  );
};

const ListAndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - INTRO;
  const active = Math.max(0, Math.min(STYLES.length - 1, Math.floor(t / PER_CLIP)));

  const cardIn = spring({ frame: frame - 6, fps, config: { damping: 18 } });

  return (
    <>
      {/* numbered list on the left */}
      <div style={{ position: "absolute", top: 520, left: 70, width: 400, fontFamily: FONT }}>
        {STYLES.map((s, i) => {
          const appear = spring({ frame: frame - i * 2, fps, config: { damping: 200 } });
          const isActive = t >= 0 && i === active;
          const done = t >= 0 && i < active;
          return (
            <div
              key={s.slug}
              style={{
                display: "flex",
                alignItems: "center",
                height: 100,
                opacity: appear * (isActive ? 1 : done ? 0.45 : 0.7),
                transform: `translateX(${(1 - appear) * -40 + (isActive ? 14 : 0)}px)`,
                color: isActive ? "#fff" : "#bdbdbd",
              }}
            >
              <span
                style={{
                  width: 64,
                  fontSize: 34,
                  fontWeight: 800,
                  color: isActive ? ACCENT : "#666",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span style={{ fontSize: isActive ? 42 : 36, fontWeight: isActive ? 800 : 600 }}>
                {s.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* card on the right: each clip wipes in from the right over the previous one */}
      <div
        style={{
          position: "absolute",
          top: 520,
          right: 60,
          width: 540,
          height: 960,
          borderRadius: 36,
          overflow: "hidden",
          background: "#111",
          boxShadow: "0 30px 80px rgba(0,0,0,.6)",
          transform: `scale(${0.85 + 0.15 * cardIn})`,
          opacity: cardIn,
        }}
      >
        {STYLES.map((s, i) => {
          const from = INTRO + i * PER_CLIP;
          // keep previous clip under the wipe, so each Sequence runs PER_CLIP + WIPE
          return (
            <Sequence key={s.slug} from={from} durationInFrames={PER_CLIP + WIPE} layout="none">
              <WipeIn first={i === 0}>
                <Clip style={s} index={i} />
              </WipeIn>
            </Sequence>
          );
        })}
      </div>
    </>
  );
};

const WipeIn: React.FC<{ children: React.ReactNode; first: boolean }> = ({ children, first }) => {
  const frame = useCurrentFrame();
  const p = first
    ? 1
    : interpolate(frame, [0, WIPE], [0, 1], {
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      });
  const edge = (1 - p) * 100;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${edge}%)` }}>{children}</AbsoluteFill>
      {p < 1 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `calc(${edge}% - 5px)`,
            width: 10,
            background: "#fff",
            boxShadow: "0 0 30px rgba(255,255,255,.8)",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const Grid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 470;
  const H = 480;
  const gap = 30;
  const top = 290;
  const left = (1080 - (W * 2 + gap)) / 2;
  const headerP = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: FONT }}>
      <div
        style={{
          position: "absolute",
          top: 140,
          width: "100%",
          textAlign: "center",
          color: "#fff",
          fontSize: 64,
          fontWeight: 800,
          letterSpacing: -1,
          opacity: headerP,
        }}
      >
        Same walk. <span style={{ color: ACCENT }}>Every style.</span>
      </div>
      {GRID.map((styleIdx, k) => {
        const col = k % 2;
        const row = Math.floor(k / 2);
        const p = spring({ frame: frame - k * 4, fps, config: { damping: 14 } });
        const s = STYLES[styleIdx];
        return (
          <div
            key={s.slug}
            style={{
              position: "absolute",
              left: left + col * (W + gap),
              top: top + row * (H + gap),
              width: W,
              height: H,
              borderRadius: 26,
              overflow: "hidden",
              transform: `scale(${p})`,
              opacity: Math.min(1, p),
            }}
          >
            <Clip style={s} index={styleIdx} startFromSec={2} />
            <div
              style={{
                position: "absolute",
                left: 16,
                bottom: 14,
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(0,0,0,.6)",
                color: "#fff",
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              {String(styleIdx + 1).padStart(2, "0")} {s.name}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Compilation: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [LIST_END - 8, LIST_END], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={LIST_END}>
        <AbsoluteFill style={{ opacity: fadeOut }}>
          <Title />
          <ListAndCard />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={LIST_END} durationInFrames={GRID_LEN}>
        <Grid />
      </Sequence>
    </AbsoluteFill>
  );
};
