import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  faArrowRight,
  faCalendar,
  faCheck,
  faChevronRight,
  faDownload,
  faEye,
  faEyeSlash,
  faMagnifyingGlass,
  faPlus,
  faUpRightFromSquare,
  faXmark
} from '@fortawesome/free-solid-svg-icons';
import {
  faBookmark,
  faCalendar as faRegularCalendar,
  faCircle,
  faCircleCheck,
  faEye as faRegularEye,
  faEyeSlash as faRegularEyeSlash,
  faSquare
} from '@fortawesome/free-regular-svg-icons';
import { faCodepen, faGithub, faLinkedin, faNpm } from '@fortawesome/free-brands-svg-icons';

const currentDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(currentDir, '..');
const iconDir = resolve(rootDir, 'src/components/icon');

const iconSets = {
  solid: [
    faArrowRight,
    faCalendar,
    faCheck,
    faChevronRight,
    faDownload,
    faEye,
    faEyeSlash,
    faMagnifyingGlass,
    faPlus,
    faUpRightFromSquare,
    faXmark
  ],
  regular: [
    faBookmark,
    faCircle,
    faCircleCheck,
    faRegularCalendar,
    faRegularEye,
    faRegularEyeSlash,
    faSquare
  ],
  brands: [faCodepen, faGithub, faLinkedin, faNpm]
};

const header = `import type { LwIconSymbolMap } from './icon-types';

// Generated from Font Awesome Free 7.2.0. Do not edit by hand.
`;

const toSymbol = (definition, styleName) => {
  const [width, height, , , pathData] = definition.icon;
  const paths = Array.isArray(pathData) ? pathData : [pathData];

  return {
    id: `lw-fa-${styleName}-${definition.iconName}`,
    viewBox: `0 0 ${width} ${height}`,
    body: paths.map((path) => `<path d="${path}"></path>`).join('')
  };
};

const toModule = (styleName, definitions) => {
  const entries = definitions
    .map((definition) => {
      const symbol = toSymbol(definition, styleName);

      return `  '${definition.iconName}': ${JSON.stringify(symbol)}`;
    })
    .join(',\n');

  const exportName = `fa${styleName[0].toUpperCase()}${styleName.slice(1)}Symbols`;

  return `${header}
export const ${exportName} = {
${entries}
} as const satisfies LwIconSymbolMap;
`;
};

await mkdir(iconDir, { recursive: true });

await Promise.all(
  Object.entries(iconSets).map(([styleName, definitions]) => {
    return writeFile(resolve(iconDir, `fa-${styleName}-symbols.ts`), toModule(styleName, definitions));
  })
);
