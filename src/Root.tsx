import React from "react";
import { CalculateMetadataFunction, Composition, Folder } from "remotion";
import e01Data from "../content/seasons/s01/e01.json";
import e02Data from "../content/seasons/s01/e02.json";
import e03Data from "../content/seasons/s01/e03.json";
import e04Data from "../content/seasons/s01/e04.json";
import e05Data from "../content/seasons/s01/e05.json";
import s02e01Data from "../content/seasons/s02/e01.json";
import s02e02Data from "../content/seasons/s02/e02.json";
import s02e03Data from "../content/seasons/s02/e03.json";
import s02e04Data from "../content/seasons/s02/e04.json";
import s02e05Data from "../content/seasons/s02/e05.json";
import s03e01Data from "../content/seasons/s03/e01.json";
import s03e02Data from "../content/seasons/s03/e02.json";
import s03e03Data from "../content/seasons/s03/e03.json";
import s03e04Data from "../content/seasons/s03/e04.json";
import s03e05Data from "../content/seasons/s03/e05.json";
import s04e01Data from "../content/seasons/s04/e01.json";
import s04e02Data from "../content/seasons/s04/e02.json";
import s04e03Data from "../content/seasons/s04/e03.json";
import s04e04Data from "../content/seasons/s04/e04.json";
import s04e05Data from "../content/seasons/s04/e05.json";
import s05e01Data from "../content/seasons/s05/e01.json";
import s05e02Data from "../content/seasons/s05/e02.json";
import s06e01Data from "../content/seasons/s06/e01.json";
import s06e02Data from "../content/seasons/s06/e02.json";
import { S05ZelvaOwl3D, type S05ZelvaOwl3DProps } from "./s05/compositions/S05ZelvaOwl3D";
import { S05Woodpecker } from "./s05/compositions/S05Woodpecker";
import { S06E01Penalty, type S06E01PenaltyProps } from "./s06/compositions/S06E01Penalty";
import { S06E02WhatsApp } from "./s06/compositions/S06E02WhatsApp";
import type { S05EpisodeData } from "./s05/types";
import type { S06EpisodeData } from "./s06/types";
import { S01E01Bumi, type EpisodeProps } from "./compositions/S01E01Bumi";
import { S01E02Bulan } from "./compositions/S01E02Bulan";
import { S01E03Matahari } from "./compositions/S01E03Matahari";
import { S01E04Planet } from "./compositions/S01E04Planet";
import { S01E05BimaSakti } from "./compositions/S01E05BimaSakti";
import { S02E01, S02E02, S02E03, S02E04, S02E05, type S02EpisodeProps } from "./s02/compositions/S02Episodes";
import { S03E01, S03E02, S03E03, S03E04, S03E05 } from "./s03/compositions/S03Episodes";
import { S04E01, S04E02, S04E03, S04E04, S04E05 } from "./s04/compositions/S04Episodes";
import {
  PILOT_DURATION_SEC,
  S02ChibiInteractionPilot,
} from "./s02/pilot/S02ChibiInteractionPilot";
import type { S02EpisodeData } from "./shared/types/episode";

const calculateEpisodeMetadata: CalculateMetadataFunction<EpisodeProps> = ({
  props,
}) => {
  const fps = props.episode?.fps ?? 30;
  const durationSec = props.episode?.durationSec ?? 60;
  return {
    fps,
    width: props.episode?.width ?? 1080,
    height: props.episode?.height ?? 1920,
    durationInFrames: Math.ceil(durationSec * fps),
  };
};

const calculateS02Metadata: CalculateMetadataFunction<S02EpisodeProps> = ({
  props,
}) => {
  const fps = props.episode?.fps ?? 30;
  const baseSec = props.episode?.durationSec ?? 55;
  const durationSec =
    props.episode?.id === "S02E01" ? baseSec + PILOT_DURATION_SEC : baseSec;
  return {
    fps,
    width: props.episode?.width ?? 1080,
    height: props.episode?.height ?? 1920,
    durationInFrames: Math.ceil(durationSec * fps),
  };
};

const calculateS06Metadata: CalculateMetadataFunction<S06E01PenaltyProps> = ({
  props,
}) => {
  const fps = props.episode?.fps ?? 30;
  return {
    fps,
    width: props.episode?.width ?? 1080,
    height: props.episode?.height ?? 1920,
    durationInFrames:
      props.episode?.durationInFrames ?? Math.ceil((props.episode?.durationSec ?? 40) * fps),
  };
};

const calculateS05ZelvaMetadata: CalculateMetadataFunction<S05ZelvaOwl3DProps> = ({
  props,
}) => {
  const fps = props.episode?.fps ?? 30;
  return {
    fps,
    width: props.episode?.width ?? 1080,
    height: props.episode?.height ?? 1920,
    durationInFrames:
      props.episode?.durationInFrames ?? Math.ceil((props.episode?.durationSec ?? 36) * fps),
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Fakta-Semesta-S01">
        <Composition
          id="S01E01"
          component={S01E01Bumi}
          durationInFrames={1800}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateEpisodeMetadata}
          defaultProps={{ episode: e01Data }}
        />
        <Composition
          id="S01E02"
          component={S01E02Bulan}
          durationInFrames={1800}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateEpisodeMetadata}
          defaultProps={{ episode: e02Data }}
        />
        <Composition
          id="S01E03"
          component={S01E03Matahari}
          durationInFrames={1800}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateEpisodeMetadata}
          defaultProps={{ episode: e03Data }}
        />
        <Composition
          id="S01E04"
          component={S01E04Planet}
          durationInFrames={1800}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateEpisodeMetadata}
          defaultProps={{ episode: e04Data }}
        />
        <Composition
          id="S01E05"
          component={S01E05BimaSakti}
          durationInFrames={1800}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateEpisodeMetadata}
          defaultProps={{ episode: e05Data }}
        />
      </Folder>
      <Folder name="Lalisya-S02">
        <Composition
          id="S02-ChibiInteractionPilot"
          component={S02ChibiInteractionPilot}
          durationInFrames={Math.ceil(PILOT_DURATION_SEC * 30)}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="S02E01"
          component={S02E01}
          durationInFrames={1560}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s02e01Data as S02EpisodeData }}
        />
        <Composition
          id="S02E02"
          component={S02E02}
          durationInFrames={1500}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s02e02Data as S02EpisodeData }}
        />
        <Composition
          id="S02E03"
          component={S02E03}
          durationInFrames={1620}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s02e03Data as S02EpisodeData }}
        />
        <Composition
          id="S02E04"
          component={S02E04}
          durationInFrames={1530}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s02e04Data as S02EpisodeData }}
        />
        <Composition
          id="S02E05"
          component={S02E05}
          durationInFrames={1650}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s02e05Data as S02EpisodeData }}
        />
      </Folder>
      <Folder name="Lalisya-S03">
        <Composition
          id="S03E01"
          component={S03E01}
          durationInFrames={1740}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s03e01Data as S02EpisodeData }}
        />
        <Composition
          id="S03E02"
          component={S03E02}
          durationInFrames={1740}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s03e02Data as S02EpisodeData }}
        />
        <Composition
          id="S03E03"
          component={S03E03}
          durationInFrames={1740}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s03e03Data as S02EpisodeData }}
        />
        <Composition
          id="S03E04"
          component={S03E04}
          durationInFrames={1740}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s03e04Data as S02EpisodeData }}
        />
        <Composition
          id="S03E05"
          component={S03E05}
          durationInFrames={1740}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s03e05Data as S02EpisodeData }}
        />
      </Folder>
      <Folder name="Lalisya-S04">
        <Composition
          id="S04E01"
          component={S04E01}
          durationInFrames={770}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s04e01Data as S02EpisodeData }}
        />
        <Composition
          id="S04E02"
          component={S04E02}
          durationInFrames={740}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s04e02Data as S02EpisodeData }}
        />
        <Composition
          id="S04E03"
          component={S04E03}
          durationInFrames={849}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s04e03Data as S02EpisodeData }}
        />
        <Composition
          id="S04E04"
          component={S04E04}
          durationInFrames={744}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s04e04Data as S02EpisodeData }}
        />
        <Composition
          id="S04E05"
          component={S04E05}
          durationInFrames={699}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS02Metadata}
          defaultProps={{ episode: s04e05Data as S02EpisodeData }}
        />
      </Folder>
      <Folder name="Lalisya-S05">
        <Composition
          id="S05E01"
          component={S05ZelvaOwl3D}
          durationInFrames={900}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS05ZelvaMetadata}
          defaultProps={{ episode: s05e01Data as S05EpisodeData }}
        />
        <Composition
          id="S05E02"
          component={S05Woodpecker}
          durationInFrames={1262}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS05ZelvaMetadata}
          defaultProps={{ episode: s05e02Data as S05EpisodeData }}
        />
      </Folder>
      <Folder name="Stickman-S06">
        <Composition
          id="S06E01"
          component={S06E01Penalty}
          durationInFrames={1135}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS06Metadata}
          defaultProps={{ episode: s06e01Data as S06EpisodeData }}
        />
        <Composition
          id="S06E02"
          component={S06E02WhatsApp}
          durationInFrames={1200}
          fps={30}
          width={1080}
          height={1920}
          calculateMetadata={calculateS06Metadata}
          defaultProps={{ episode: s06e02Data as S06EpisodeData }}
        />
      </Folder>
    </>
  );
};
