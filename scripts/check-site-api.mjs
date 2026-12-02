import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { familyExample } from '../website/examples.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const api=JSON.parse(fs.readFileSync(path.join(root,'website/data/api.json'),'utf8'));
const find=tag=>api.components.find(c=>c.tag===tag);
test('all registered exports have exactly one API entry and a composition example',()=>{
 const entry=fs.readFileSync(path.join(root,'src/index.ts'),'utf8');
 const exported=[...entry.matchAll(/export \* from ["']([^"']+)["']/g)].flatMap(([,file])=>{
  const source=fs.readFileSync(path.resolve(root,'src',file+'.ts'),'utf8');
  return [...source.matchAll(/@customElement\(["']([^"']+)["']\)/g)].map(m=>m[1]);
 });
 assert.deepEqual(api.components.map(c=>c.tag).sort(), exported.sort());
 for(const c of api.components) {
  const example=familyExample(c.tag);
  assert.ok(example,'Missing composition example: '+c.tag);
  assert.ok(example.markup.includes('<'+c.tag),'Example must actually include '+c.tag);
 }
});
test('reference preserves native types, defaults, attribute aliases, and slots',()=>{
 const button=find('lw-button');
 assert.match(button.properties.find(p=>p.name==='variant').type,/filled/);
 assert.match(button.properties.find(p=>p.name==='variant').type,/outline/);
 assert.equal(button.properties.find(p=>p.name==='disabled').default,'false');
 assert.equal(button.properties.find(p=>p.name==='iconOnly').attribute,'icon-only');
 assert.ok(button.slots.some(s=>s.name==='leading-icon'));
 assert.ok(!button.methods.some(m=>m.name==='handleClick'||m.name==='render'));
});
test('switch exposes its inherited checkbox contract',()=>{
 const checkbox=find('lw-checkbox');
 const sw=find('lw-switch');
 for(const property of checkbox.properties) assert.ok(sw.properties.some(p=>p.name===property.name));
 assert.ok(sw.properties.some(p=>p.name==='checked'&&p.owner==='lw-checkbox'));
});
test('reference contains real dialog behavior and shared feedback styling',()=>{
 assert.ok(find('lw-dialog').methods.some(m=>m.name==='showModal'));
 assert.ok(find('lw-dialog').events.some(e=>e.name==='lw-dialog-close'));
 assert.ok(find('lw-toast').tokens.some(t=>t.name==='--lw-comp-action-container-justify-content'));
});
test('published data contains no local machine paths',()=>{
 assert.doesNotMatch(JSON.stringify(api),/\b[A-Za-z]:[\\/]/);
});
