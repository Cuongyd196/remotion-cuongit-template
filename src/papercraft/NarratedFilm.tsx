import React from "react";
import { AbsoluteFill, Audio, getStaticFiles, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { chunkCaption, wordStarts } from "./captions";
import type { Narration, NarrationLine } from "./types";
import { useVietnameseFont, vietnameseFontFamily } from "./useVietnameseFont";

const MUSIC = 0.65; // the film's own music and paper sounds, between lines
const DUCK = 0.23; // and under a spoken line
const RAMP = 0.25; // seconds to go from one to the other
const CAPTION_FONT = 46;
const CAPTION_MAX_CHARS = 30; // one line at CAPTION_FONT inside a 1080 px frame
const TAIL = 0.25; // a caption stays this long after its line ends

/** The film's volume at a time: ducked while anyone speaks, so the voice always reads over the music. */
const filmVolume = (t: number, lines: NarrationLine[]) => {
  let duck = 0;
  for (const l of lines) {
    const a = l.at - RAMP, b = l.at + l.durationSec + RAMP;
    if (t > a && t < b) duck = Math.max(duck, Math.min(1, (t - a) / RAMP, (b - t) / RAMP));
  }
  return MUSIC + (DUCK - MUSIC) * duck;
};

/** One line of caption; the word being read lights up. */
const Caption: React.FC<{ text: string; durationSec: number }> = ({ text, durationSec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const words = text.split(" "), starts = wordStarts(text, durationSec);
  return (
    <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ whiteSpace: "nowrap", padding: "16px 34px 18px", borderRadius: 24, background: "rgba(14,12,22,0.78)", border: "2px solid rgba(95,227,255,0.5)", boxShadow: "0 8px 30px rgba(0,0,0,0.4)", fontWeight: 900, fontSize: CAPTION_FONT, lineHeight: 1.2, transform: `scale(${0.9 + 0.1 * pop})`, opacity: Math.min(1, pop * 1.5) }}>
        {words.map((w, i) => {
          const on = t >= starts[i], now = on && (i === words.length - 1 || t < starts[i + 1]);
          return (
            <span key={i} style={{ color: now ? "#5fe3ff" : on ? "#ffffff" : "rgba(255,255,255,0.45)" }}>
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Films are too heavy for git, so a fresh clone has none until it is rendered: say how instead of failing. */
const MissingFilm: React.FC<{ film: string }> = ({ film }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 80, textAlign: "center", color: "#fff", background: "#2a2430", fontSize: 44, lineHeight: 1.5 }}>
    <div>
      Chưa có phim <b>public/{film}</b>
      <br />
      Chạy: npm run papercraft:film -- {film.split("/")[1]}
    </div>
  </AbsoluteFill>
);

/** A papercraft film with a voice and one-line captions. */
export const NarratedFilm: React.FC<{ narration: Narration }> = ({ narration }) => {
  useVietnameseFont();
  const { fps } = useVideoConfig();
  if (!getStaticFiles().some((f) => f.name === narration.film)) return <MissingFilm film={narration.film} />;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: vietnameseFontFamily }}>
      <OffthreadVideo src={staticFile(narration.film)} volume={(f) => filmVolume(f / fps, narration.lines)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {narration.lines.map((line) => (
        <Sequence key={line.id} name={line.id} from={Math.round(line.at * fps)} durationInFrames={Math.ceil((line.durationSec + TAIL) * fps)} layout="none">
          <Audio src={staticFile(line.audioPath)} />
          {chunkCaption(line.show, line.durationSec, CAPTION_MAX_CHARS).map((c, i, all) => {
            const from = Math.round(c.from * fps), to = Math.round(c.to * fps) + (i === all.length - 1 ? Math.round(TAIL * fps) : 0);
            return (
              <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)} layout="none">
                <Caption text={c.text} durationSec={c.to - c.from} />
              </Sequence>
            );
          })}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
