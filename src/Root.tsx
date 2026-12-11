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
import { S01E01Bumi, type EpisodeProps } from "./compositions/S01E01Bumi";
import { S01E02Bulan } from "./compositions/S01E02Bulan";
import { S01E03Matahari } from "./compositions/S01E03Matahari";
import { S01E04Planet } from "./compositions/S01E04Planet";
import { S01E05BimaSakti } from "./compositions/S01E05BimaSakti";
import { S02E01, S02E02, S02E03, S02E04, S02E05, type S02EpisodeProps } from "./s02/compositions/S02Episodes";
import type { S02EpisodeData } from "./s02/types";
import { S02LalisyaVectorDesignV4 } from "./s02/v4/S02LalisyaVectorDesignV4";
import { S02LalisyaVectorDemoV4 } from "./s02/v4/S02LalisyaVectorDemoV4";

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
  const durationSec = props.episode?.durationSec ?? 55;
  return {
    fps,
    width: props.episode?.width ?? 1080,
    height: props.episode?.height ?? 1920,
    durationInFrames: Math.ceil(durationSec * fps),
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
          id="S02-LalisyaVectorDesign-V4"
          component={S02LalisyaVectorDesignV4}
          durationInFrames={30}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="S02-LalisyaVectorDemo-V4"
          component={S02LalisyaVectorDemoV4}
          durationInFrames={750}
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
    </>
  );
};
