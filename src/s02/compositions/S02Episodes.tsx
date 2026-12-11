import React from "react";
import { S02EpisodeShell } from "../components/S02EpisodeShell";
import type { S02EpisodeData } from "../types";

export type S02EpisodeProps = {
  episode: S02EpisodeData;
};

export const S02E01: React.FC<S02EpisodeProps> = ({ episode }) => (
  <S02EpisodeShell episode={episode} />
);

export const S02E02: React.FC<S02EpisodeProps> = ({ episode }) => (
  <S02EpisodeShell episode={episode} />
);

export const S02E03: React.FC<S02EpisodeProps> = ({ episode }) => (
  <S02EpisodeShell episode={episode} />
);

export const S02E04: React.FC<S02EpisodeProps> = ({ episode }) => (
  <S02EpisodeShell episode={episode} />
);

export const S02E05: React.FC<S02EpisodeProps> = ({ episode }) => (
  <S02EpisodeShell episode={episode} />
);
