import type { LwIconStyle } from './icon-types';

const defaultSpriteBasePath = new URL(/* @vite-ignore */ './fontawesome-symbols/', import.meta.url).href;
const normalizeBasePath = (basePath: string) => basePath.replace(/\/$/, '');

export function getIconHref(iconStyle: LwIconStyle, name: string, spriteBasePath: string) {
  if (!name) {
    return undefined;
  }

  const basePath = spriteBasePath || defaultSpriteBasePath;

  return `${normalizeBasePath(basePath)}/fa-${iconStyle}.svg#${name}`;
}
