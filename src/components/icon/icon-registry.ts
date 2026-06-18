import { faBrandsSymbols } from './fa-brands-symbols';
import { faRegularSymbols } from './fa-regular-symbols';
import { faSolidSymbols } from './fa-solid-symbols';
import type { LwIconStyle, LwIconSymbol, LwIconSymbolMap } from './icon-types';

const iconSymbolsByStyle = {
  solid: faSolidSymbols,
  regular: faRegularSymbols,
  brands: faBrandsSymbols
} as const satisfies Record<LwIconStyle, LwIconSymbolMap>;

const insertedSprites = new Set<LwIconStyle>();

export function getIconSymbol(iconStyle: LwIconStyle, name: string): LwIconSymbol | undefined {
  return iconSymbolsByStyle[iconStyle][name];
}

export function ensureIconSprite(iconStyle: LwIconStyle) {
  if (typeof document === 'undefined' || insertedSprites.has(iconStyle)) {
    return;
  }

  const existingSprite = document.querySelector(`[data-lw-icon-sprite="${iconStyle}"]`);

  if (existingSprite) {
    insertedSprites.add(iconStyle);
    return;
  }

  const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const symbols = Object.values(iconSymbolsByStyle[iconStyle])
    .map((symbol) => `<symbol id="${symbol.id}" viewBox="${symbol.viewBox}">${symbol.body}</symbol>`)
    .join('');

  sprite.setAttribute('aria-hidden', 'true');
  sprite.setAttribute('data-lw-icon-sprite', iconStyle);
  sprite.setAttribute('focusable', 'false');
  sprite.style.display = 'none';
  sprite.innerHTML = symbols;

  document.body.prepend(sprite);
  insertedSprites.add(iconStyle);
}
