// Thumbnail entry point, separate from the episode project so thumbnails/ stays self-contained.
// Render: cd remotion && npx remotion still ../thumbnails/src/index.ts <id> ../thumbnails/<id>.png --public-dir=public
import {registerRoot} from 'remotion';
import {Root} from './Root';
registerRoot(Root);
