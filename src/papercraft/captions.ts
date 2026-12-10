export type CaptionChunk = { text: string; from: number; to: number };

// Roughly how long a piece of text takes to say: its letters, plus a little per word
const weight = (text: string) => text.split(/\s+/).reduce((s, w) => s + w.replace(/[^\p{L}\p{N}]/gu, "").length + 1, 0);

/**
 * Cuts a caption into pieces that each fit on one line, with start and end times (seconds into the line).
 * A "|" in the text forces a cut; otherwise it breaks after a sentence, at a late comma, or when the line is full.
 */
export function chunkCaption(text: string, durationSec: number, maxChars: number): CaptionChunk[] {
  const pieces: string[] = [];
  for (const part of text.split("|").map((p) => p.trim()).filter(Boolean)) {
    let cur = "";
    for (const word of part.split(/\s+/)) {
      if (cur && cur.length + 1 + word.length > maxChars) {
        pieces.push(cur);
        cur = word;
      } else cur = cur ? `${cur} ${word}` : word;
      // a sentence always ends its line; a comma only when the line is already long
      if (/[.!?]$/.test(cur) || (/[…,;:]$/.test(cur) && cur.length > maxChars * 0.6)) {
        pieces.push(cur);
        cur = "";
      }
    }
    if (cur) pieces.push(cur);
  }
  // no one-word leftover on its own line if it fits on the previous one
  for (let i = pieces.length - 1; i > 0; i--) {
    if (!pieces[i].includes(" ") && !/[.!?]$/.test(pieces[i - 1]) && pieces[i - 1].length + 1 + pieces[i].length <= maxChars + 6) pieces.splice(i - 1, 2, `${pieces[i - 1]} ${pieces[i]}`);
  }
  const total = pieces.reduce((s, p) => s + weight(p), 0) || 1;
  let t = 0;
  return pieces.map((p) => {
    const from = t;
    t += (weight(p) / total) * durationSec;
    return { text: p, from, to: t };
  });
}

/** When each word of a piece starts, seconds from the piece's start. */
export function wordStarts(text: string, durationSec: number): number[] {
  const words = text.split(" "), total = words.reduce((s, w) => s + weight(w), 0) || 1;
  let acc = 0;
  return words.map((w) => {
    const s = (acc / total) * durationSec;
    acc += weight(w);
    return s;
  });
}
