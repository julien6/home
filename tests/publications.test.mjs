import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergePublications } from '../src/lib/publications.js';
import { readFileSync } from 'node:fs';
const load = name => JSON.parse(readFileSync(new URL(`../src/content/${name}.json`, import.meta.url), 'utf8'));
const manual = load('publications');
const catalog = load('catalog');
const scholar = load('scholar');

test('curated bibliography preserves distinct venues, current papers, and excludes unreviewed sources', () => {
  const papers=mergePublications(manual,catalog,scholar);
  assert.equal(papers.length,manual.length);
  for(const id of ['icaart-investigation-2027','icaart-commons-2027','gamax-2026','masspace-satellite-2026','rjcia-cyberdefence-2023','jfsma-cyberdefence-2023','ressi-cyberdefence-2023']) assert(papers.some(x=>x.id===id));
  assert(!papers.some(x=>x.id==='hal:hal-05830409'));
  assert.equal(papers.filter(x=>x.id==='thesis-2025').length,1);
});
test('matches explicit identifiers and DOI without merging unrelated similar titles', () => {
  const curated=[{id:'one',source:'manual',title:'Example study',doi:'10.1/Example',source_ids:['hal:one']}];
  const source={sources:{hal:{publications:[{id:'hal:one',source:'hal',title:'Example',review_required:true},{id:'hal:two',source:'hal',title:'Example study',review_required:true},{id:'hal:three',source:'hal',doi:'https://doi.org/10.1/example',review_required:true}]}}};
  assert.deepEqual(mergePublications(curated,source,{publications:[]}),curated);
  source.sources.hal.publications[1].review_required=false;
  assert.equal(mergePublications(curated,source,{publications:[]}).length,2);
});
