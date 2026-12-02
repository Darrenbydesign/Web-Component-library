import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { families,parentTag,familyMembers,familyTokens,guides,anatomy } from '../website/documentation.js';
import {gettingStarted,foundationContent} from '../website/learning-pages.js';
const api=JSON.parse(fs.readFileSync(new URL('../website/data/api.json',import.meta.url),'utf8'));
const roots=api.components.filter(c=>parentTag(c.tag)===c.tag);
test('every element belongs to exactly one family and every family has design guidance',()=>{
 const all=roots.flatMap(c=>familyMembers(api.components,c.tag).map(m=>m.tag));
 assert.deepEqual(all.sort(),api.components.map(c=>c.tag).sort());
 for(const root of roots){assert.ok(guides[root.tag],root.tag);assert.ok(guides[root.tag].good&&guides[root.tag].bad&&guides[root.tag].access,root.tag);}
 for(const [parent,children] of Object.entries(families))for(const child of children){assert.equal(parentTag(child),parent);assert.ok(anatomy[child],child);}
});
test('family tokens include every child token exactly once',()=>{
 for(const root of roots){
  const expected=[...new Set(familyMembers(api.components,root.tag).flatMap(c=>c.tokens.map(t=>t.name)))].sort();
  assert.deepEqual(familyTokens(api.components,root.tag).map(t=>t.name).sort(),expected);
 }
});
test('consumer documentation uses package installation and has no development-host instructions',()=>{
 const start=gettingStarted(value=>value,api.package);
 assert.ok(start.includes('npm install '+api.package));
 assert.ok(start.includes('import "'+api.package+'"'));
 const publicSources=start+foundationContent(value=>value)+fs.readFileSync(new URL('../website/main.js',import.meta.url),'utf8');
 assert.doesNotMatch(publicSources,/localhost|127\.0\.0\.1|git clone|npm pack|site:dev|\.tgz/);
});
test('foundations includes executable composition examples and task-level guidance',()=>{
 const html=foundationContent(value=>value);
 for(const section of ['layout','states','patterns','theming'])assert.ok(html.includes('id="'+section+'"'));
 for(const tag of ['lw-card-group','lw-form-control','lw-tab','lw-tag'])assert.ok(html.includes('<'+tag));
});
