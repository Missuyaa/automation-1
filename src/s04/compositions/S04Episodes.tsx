import React from "react";
import { EpisodeStage } from "../../shared/scenes/EpisodeStage";
import type { S02EpisodeProps } from "../../s02/compositions/S02Episodes";
import { renderS04Scene } from "../S04SceneRouter";

export const S04E01: React.FC<S02EpisodeProps> = ({ episode }) => (
  <EpisodeStage episode={episode} renderSceneOverride={renderS04Scene} />
);

export const S04E02: React.FC<S02EpisodeProps> = ({ episode }) => (
  <EpisodeStage episode={episode} renderSceneOverride={renderS04Scene} />
);

export const S04E03: React.FC<S02EpisodeProps> = ({ episode }) => (
  <EpisodeStage episode={episode} renderSceneOverride={renderS04Scene} />
);

export const S04E04: React.FC<S02EpisodeProps> = ({ episode }) => (
  <EpisodeStage episode={episode} renderSceneOverride={renderS04Scene} />
);

export const S04E05: React.FC<S02EpisodeProps> = ({ episode }) => (
  <EpisodeStage episode={episode} renderSceneOverride={renderS04Scene} />
);
