// Turns the demo's frames (npm run record-demo) into assets/demo.gif with ffmpeg: 880 wide, one shared palette.
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';

const filters =
  'fps=12,scale=880:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4';
execFileSync('ffmpeg', [
  ...['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0'],
  ...['-i', 'test-results/record/frames/frames.txt', '-vf', filters, 'assets/demo.gif'],
]);
console.log(`assets/demo.gif: ${String(Math.round(statSync('assets/demo.gif').size / 1024))} KB`);
