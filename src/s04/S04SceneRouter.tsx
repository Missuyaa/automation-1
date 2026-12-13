import type { SceneOverrideRenderer } from "../shared/scenes/EpisodeStage";
import { S04E01Scene } from "./visuals/S04E01ZipperVisual";
import { S04E02Scene } from "./visuals/S04E02PenVisual";
import { S04E03Scene } from "./visuals/S04E03ThermalVisual";
import { S04E04Scene } from "./visuals/S04E04TapeVisual";
import { S04E05Scene } from "./visuals/S04E05StickerVisual";

export const renderS04Scene: SceneOverrideRenderer = ({
  episodeId,
  scene,
  sceneDurationFrames,
  speechEnergy,
}) => {
  // Shared Chibi catchphrase segment is rendered by EpisodeStage at its timeline position
  if (scene.id.endsWith("-catchphrase") || scene.dialogue.includes("Maksudnya gimana sih?")) {
    return null;
  }

  switch (episodeId) {
    case "S04E01":
      return (
        <S04E01Scene
          scene={scene}
          sceneDurationFrames={sceneDurationFrames}
          speechEnergy={speechEnergy}
        />
      );
    case "S04E02":
      return (
        <S04E02Scene
          scene={scene}
          sceneDurationFrames={sceneDurationFrames}
          speechEnergy={speechEnergy}
        />
      );
    case "S04E03":
      return (
        <S04E03Scene
          scene={scene}
          sceneDurationFrames={sceneDurationFrames}
          speechEnergy={speechEnergy}
        />
      );
    case "S04E04":
      return (
        <S04E04Scene
          scene={scene}
          sceneDurationFrames={sceneDurationFrames}
          speechEnergy={speechEnergy}
        />
      );
    case "S04E05":
      return (
        <S04E05Scene
          scene={scene}
          sceneDurationFrames={sceneDurationFrames}
          speechEnergy={speechEnergy}
        />
      );
    default:
      return null;
  }
};
