import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {validate,emptyProject,newScene,resolveWord} from '../src/project.mjs';import {definitions} from '../src/tools.mjs';
test('demo has valid schema',async()=>{let p=JSON.parse(await fs.readFile(new URL('../examples/demo.json',import.meta.url),'utf8'));assert.deepEqual(validate(p).errors,[]);assert.equal(validate(p).duration,12);assert.ok(resolveWord(p,'town'))});
test('valid new scene; invalid gap rejected',()=>{let p=emptyProject('sample');p.scenes=[newScene({id:'one',duration:5})];assert.deepEqual(validate(p).errors,[]);p.scenes[0].shots[0].end=4;assert.ok(validate(p).errors.length)});
test('MCP tool names unique',()=>assert.equal(new Set(definitions.map(d=>d.name)).size,definitions.length));
import {compileTownScript} from '../src/townscript.mjs';
import {effectSamples} from '../web/sfx.mjs';
test('TownScript demo compiles, has contiguous shots and global sound times',async()=>{let p=compileTownScript(await fs.readFile(new URL('../examples/first-town.town',import.meta.url),'utf8'));assert.deepEqual(validate(p).errors,[]);assert.equal(p.scenes.length,2);assert.equal(p.sfx.length,6);assert.ok(p.sfx.some(x=>x.start>6))});
test('TownScript has line diagnostics and rejects overlap',()=>{assert.throws(()=>compileTownScript('project a "A"\nscene x street day 2\nunknown\nend'),/Line 3/);assert.throws(()=>compileTownScript('project a "A"\nscene x street day 2\nactor a leo center\nact a 0 2 walk\nact a 1 2 run\nend'),/overlapping/)});
test('SFX deterministic finite PCM',()=>{let a=effectSamples('whoosh',.2,8000),b=effectSamples('whoosh',.2,8000);assert.equal(a.length,1600);assert.deepEqual(a,b);assert.ok(a.some(x=>Math.abs(x)>.05));assert.ok(a.every(Number.isFinite))});
