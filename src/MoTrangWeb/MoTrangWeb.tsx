import React from "react";
import { NarratedFilm } from "../papercraft/NarratedFilm";
import { narration } from "./narration";

export const moTrangWebDuration = Math.round(narration.duration * 30);

export const MoTrangWeb: React.FC = () => <NarratedFilm narration={narration} />;
