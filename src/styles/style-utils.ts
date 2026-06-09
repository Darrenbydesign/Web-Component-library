import { css, unsafeCSS } from 'lit';

import tokensCss from './tokens.css?raw';
import sharedCss from './shared.css?raw';

export const tokenStyles = css`${unsafeCSS(tokensCss)}`;
export const sharedStyles = css`${unsafeCSS(sharedCss)}`;

export const makeStyles = (cssText: string) => css`${unsafeCSS(cssText)}`;
