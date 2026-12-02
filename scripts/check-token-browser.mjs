import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { describeToken, filterTokens, tokenBrowser } from '../website/tokens.js';
const api = JSON.parse(fs.readFileSync(new URL('../website/data/api.json', import.meta.url), 'utf8'));
const describe = name => describeToken({ name });
test('specific CSS concepts take precedence over ambiguous words', () => {
 assert.equal(describe('--lw-comp-side-nav-category-label-font-size').group, 'Typography');
 assert.equal(describe('--lw-comp-button-filled-container-border-color-default').group, 'Colors');
 assert.equal(describe('--lw-comp-control-focus-ring-offset').group, 'Borders & shape');
 assert.equal(describe('--lw-comp-card-media-frame-aspect-ratio').group, 'Sizing');
 assert.equal(describe('--lw-comp-control-state-opacity-disabled').group, 'Effects & motion');
 assert.deepEqual(describe('--lw-comp-input-container-border-color-invalid').states, ['Invalid']);
 assert.deepEqual(describe('--lw-comp-button-toggle-container-background-pressed-hover').states, ['Hover','Pressed']);
});
test('all current component tokens are grouped without losing shared or inherited tokens', () => {
 for (const component of api.components) {
  const tokens = component.tokens.map(describeToken);
  assert.equal(filterTokens(tokens).length, component.tokens.length);
  assert.ok(tokens.every(token => token.group !== 'Other'), component.tag);
  for (const token of tokens) assert.ok(tokenBrowser(component.tokens).includes(token.name), token.name);
 }
});
test('search accepts phrases and full names, and intersects purpose and state', () => {
 const tokens = api.components.find(c=>c.tag==='lw-button').tokens.map(describeToken);
 const result = filterTokens(tokens, { query:'  PRESSED background ',group:'Colors',state:'Hover' });
 assert.deepEqual(result.map(t=>t.name), ['--lw-comp-button-toggle-container-background-pressed-hover']);
 assert.equal(filterTokens(tokens,{query:result[0].name}).length,1);
 assert.equal(filterTokens(tokens,{query:'background',group:'Typography'}).length,0);
 assert.equal(filterTokens(tokens,{query:'<script>alert(1)</script>'}).length,0);
 assert.ok(filterTokens(tokens,{state:'Shared'}).every(t=>t.states.includes('Shared')));
});
test('empty components omit inactive search controls', () => {
 assert.ok(!tokenBrowser([]).includes('id="token-search"'));
});
