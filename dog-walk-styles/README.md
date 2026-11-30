# 10 Claude Animation styles: compilation

1080×1920, 30 fps, about 17.6 s. Black background, a title, a numbered list on the left and a card on the right. Each style plays for 1.2 s and the next one comes in with a horizontal wipe. It ends on a grid of 6 clips.

## Adding your clips

Put the Veo/Kling/Runway clips in `public/clips/` with these exact names (.mp4, .mov or .webm):

| # | File |
|---|------|
| 1 | `01-claymation.mp4` |
| 2 | `02-3d-animated.mp4` |
| 3 | `03-storybook.mp4` |
| 4 | `04-toy-bricks.mp4` |
| 5 | `05-pixel-art.mp4` |
| 6 | `06-anime.mp4` |
| 7 | `07-flat-vector.mp4` |
| 8 | `08-comic-book.mp4` |
| 9 | `09-tv-cartoon.mp4` |
| 10 | `10-low-poly.mp4` |

Any clip that is missing shows as a colored placeholder.

```bash
npm install
npm run studio   # preview in the browser
npm run render   # writes out/compilation.mp4
```

## Settings

- Clip length, wipe length and grid length: the constants at the top of `src/Compilation.tsx`
- Order, names and the 6 styles in the grid: `src/styles.ts` (`STYLES`, `GRID`)
- In the list, each clip plays from 1 s into the source. In the grid it plays from 2 s (`startFromSec`).
