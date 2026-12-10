export type NarrationLine = { id: string; at: number; show: string; audioPath: string; durationSec: number };
export type Narration = { duration: number; film: string; lines: NarrationLine[] };
