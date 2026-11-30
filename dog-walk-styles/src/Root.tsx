import { Composition } from "remotion";
import { Compilation, TOTAL_FRAMES, FPS } from "./Compilation";

export const RemotionRoot = () => (
  <Composition
    id="Compilation"
    component={Compilation}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={TOTAL_FRAMES}
  />
);
