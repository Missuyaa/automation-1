import React from "react";
import { CalculateMetadataFunction, Composition, Folder } from "remotion";
import e01Data from "../content/seasons/s01/e01.json";
import e02Data from "../content/seasons/s01/e02.json";
import e03Data from "../content/seasons/s01/e03.json";
import e04Data from "../content/seasons/s01/e04.json";
import e05Data from "../content/seasons/s01/e05.json";
import { S01E01Bumi, type EpisodeProps } from "./compositions/S01E01Bumi";
import { S01E02Bulan } from "./compositions/S01E02Bulan";
import { S01E03Matahari } from "./compositions/S01E03Matahari";
import { S01E04Planet } from "./compositions/S01E04Planet";
import { S01E05BimaSakti } from "./compositions/S01E05BimaSakti";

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

export const RemotionRoot: React.FC = () => {
  return (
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
  );
};
