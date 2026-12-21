import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
const html = (...parts) => readFileSync(path.join('dist', ...parts, 'index.html'), 'utf8');

test('bilingual static pages expose publications without client-side rendering', () => {
  for (const lang of ['en', 'fr']) {
    const page = html(lang, 'publications');
    assert.match(page, new RegExp(`<html lang="${lang}"`));
    for (const name of ['GAMAX:', 'ICAART 2027', 'MASSpace 2026']) assert.ok(page.includes(name), name);
    assert.ok(!page.includes('Innovative Approach Reveals How Receptors'));
    assert.match(page, /aria-sort="descending"/);
    assert.ok(page.includes('/home/'));
    for (const section of ['research','projects','teaching','supervision','service','awards','talks','cv','news','contact']) assert.ok(existsSync(path.join('dist',lang,section,'index.html')), `${lang}/${section}`);
  }
  assert.ok(existsSync('dist/documents/manuscript.pdf'));
  assert.ok(existsSync('dist/documents/jfsma_2026.pdf'));
  assert.ok(existsSync('dist/sitemap-index.xml'));
});

test('both thesis versions are accessible and identify the English translation', () => {
  for (const lang of ['en', 'fr']) {
    for (const section of ['cv', 'research', 'publications']) {
      const page = html(lang, section);
      assert.match(page, /href="\/home\/(?:preview\/)?documents\/manuscript-fr\.pdf" hreflang="fr"/);
      assert.match(page, /href="\/home\/(?:preview\/)?documents\/manuscript-en\.pdf" hreflang="en"/);
      assert.ok(page.includes(lang === 'fr' ? 'Traduction anglaise non officielle (PDF)' : 'Unofficial English translation (PDF)'));
    }
    const cv = html(lang, 'cv');
    assert.ok(cv.includes(lang === 'fr' ? 'Lire le manuscrit en français' : 'Read the unofficial English translation'));
  }
  assert.ok(existsSync('dist/documents/manuscript.pdf'));
  assert.ok(existsSync('dist/documents/manuscript-fr.pdf'));
  assert.ok(existsSync('dist/documents/manuscript-en.pdf'));
  assert.ok(existsSync('dist/documents/thesis-pca-supplement.pdf'));
  for (const lang of ['en', 'fr']) {
    assert.match(html(lang, 'research'), /href="\/home\/(?:preview\/)?documents\/thesis-pca-supplement\.pdf"/);
  }
});

test('project pages link back to curated publications', () => {
  const page = html('fr', 'projects', 'gamax');
  assert.match(page, /\/home\/(?:preview\/)?fr\/publications\/#gamax-2026/);
  assert.ok(page.includes('Présentation'));
});

test('root homepage is generated and contains legacy URL redirects', () => {
  const page = html();
  assert.match(page, /<html lang="en"/);
  assert.match(page, /href="\/home\/(?:preview\/)?fr\/" hreflang="fr"/);
  assert.ok(page.includes('Julien Soulé'));
  assert.ok(page.includes("hash.startsWith('#/')"));
  assert.ok(!page.includes('<div id="root"></div>'));
});

test('language selector keeps the current page and exposes its target language', () => {
  const en = html('en', 'projects', 'mimico');
  const fr = html('fr', 'projects', 'mimico');
  assert.match(en, /href="\/home\/(?:preview\/)?fr\/projects\/mimico\/" hreflang="fr"/);
  assert.match(fr, /href="\/home\/(?:preview\/)?en\/projects\/mimico\/" hreflang="en"/);
  assert.ok(en.includes('Lire cette page en français'));
  assert.ok(fr.includes('View this page in English'));
  assert.match(en, /<svg aria-hidden="true"/);
});

test('French pages identify Julien as a researcher and retain proper names', () => {
  const home = html('fr');
  assert.match(home, /<html lang="fr"/);
  assert.ok(home.includes('Chercheur en IA et systèmes multi-agents'));
  assert.ok(home.includes('Chercheur postdoctoral à l’IRIT'));
  for (const section of ['talks', 'service']) {
    assert.ok(!html('fr', section).includes('Traduction à venir'), `${section}: unexpected translation warning`);
  }
  assert.ok(html('fr', 'teaching').includes('Giorgia Nadizar'));
});

test('current research and talks appear on both localized sites', () => {
  for (const lang of ['fr','en']) {
    assert.ok(html(lang,'projects','mimico').includes('MIMICO'));
    assert.ok(html(lang,'projects','flomas').includes('MIAI'));
    const calisicell = html(lang,'projects','calisicell');
    assert.ok(calisicell.includes('https://gitlab.com/isicell-irit'));
    assert.ok(calisicell.includes('David Bernard'));
    const airbus = html(lang,'projects','ai4env-worldmodels');
    assert.ok(airbus.includes('Airbus'));
    assert.ok(airbus.includes('2027'));
    assert.ok(html(lang,'supervision').includes('Enzo Claeyssen'));
    const talks = html(lang,'talks');
    assert.ok(talks.includes('Learning Multi-Agent Dynamics with Partial Knowledge'));
    assert.ok(talks.includes('World Models: Overview, Evaluation, and Neuro-Symbolic Perspectives'));
    assert.ok(html(lang,'cv').includes('cv-julien-soule-optimisation-ml.pdf'));
  }
  assert.ok(existsSync('dist/documents/cv-julien-soule-optimisation-ml.pdf'));
});

test('reviewing activity and collaborator roles appear in both languages', () => {
  for (const lang of ['en', 'fr']) {
    const service = html(lang, 'service');
    assert.match(service, lang === 'fr' ? /ICAPS \(2026 et 2027\)/ : /ICAPS \(2026 and 2027\)/);
    const project = html(lang, 'projects', 'calisicell');
    assert.ok(project.includes(lang === 'fr' ? 'David Bernard, développeur d’ISiCell' : 'ISiCell developer David Bernard'));
    assert.ok(project.includes(lang === 'fr' ? 'Sylvain Cussat-Blanc, professeur' : 'professor Sylvain Cussat-Blanc'));
    assert.ok(html(lang, 'publications').includes(lang === 'fr' ? 'Auteurs : ' : 'Authors: '));
  }
});

test('publication author labels agree with the number of authors', () => {
  for (const lang of ['en', 'fr']) {
    const page = html(lang, 'publications');
    const row = id => page.match(new RegExp(`<tr id="${id}"[\\s\\S]*?<\\/tr>`))?.[0] || '';
    for (const id of ['gamax-2026', 'masspace-satellite-2026', 'thesis-2025'])
      assert.ok(row(id).includes(lang === 'fr' ? 'Auteur : ' : 'Author: '), `${lang}: ${id}`);
    for (const id of ['icaart-investigation-2027', 'jfsma-world-models-2026'])
      assert.ok(row(id).includes(lang === 'fr' ? 'Auteurs : ' : 'Authors: '), `${lang}: ${id}`);
  }
});

test('teaching is listed in reverse chronological order, including planned courses', () => {
  for (const lang of ['en', 'fr']) {
    const page = html(lang, 'teaching');
    const periods = [...page.matchAll(/class="activity-period">([^<]+)<\/div>/g)].map(match => match[1]);
    assert.ok(periods.length > 0);
    const dates = periods.map(period => (period.match(/\b(?:19|20)\d{2}\b/g) || []).map(Number));
    assert.ok(dates.every(years => years.length), 'each teaching activity has a year');
    for (let i = 1; i < dates.length; i++) {
      const previous = dates[i - 1], current = dates[i];
      assert.ok(Math.max(...previous) > Math.max(...current) ||
        (Math.max(...previous) === Math.max(...current) && previous[0] >= current[0]), periods.join(', '));
    }
    assert.match(periods[0], lang === 'fr' ? /2027.*prévu/ : /2027.*planned/);
  }
});

test('homepage highlights link to the current academic CV and scientific contributions', () => {
  for (const lang of ['fr','en']) {
    const home = html(lang);
    assert.ok(home.includes(lang === 'fr' ? '/documents/cv-academique-julien-soule.pdf' : '/documents/cv-academic-julien-soule-en.pdf'));
    assert.ok(home.includes('/publications/#aamas-explainability-2025'));
    assert.ok(home.includes('/publications/#jfsma-world-models-2026'));
    assert.ok(home.includes('/projects/mimico/'));
    assert.ok(home.includes('/projects/calisicell/'));
    assert.ok(home.includes('<details class="mobile-navigation"'));
    const worldModel = html(lang,'projects','ns-mawm');
    assert.ok(worldModel.includes('/publications/#jfsma-world-models-2026'));
    assert.ok(html(lang,'cv').includes('/documents/cv-academique-julien-soule.pdf'));
    assert.ok(html(lang,'cv').includes('/documents/cv-academic-julien-soule-en.pdf'));
    assert.ok(html(lang,'cv').includes('/documents/cv-industry-julien-soule-en.pdf'));
  }
  assert.ok(existsSync('dist/documents/cv-academique-julien-soule.pdf'));
  assert.ok(existsSync('dist/documents/cv-academic-julien-soule-en.pdf'));
  assert.ok(existsSync('dist/documents/cv-industry-julien-soule-en.pdf'));
  assert.ok(!existsSync('dist/candidatures'));
  assert.ok(!existsSync('dist/documents/FLOMAS_LEFEVRE_BETTINELLI.pdf'));
  assert.ok(!existsSync('dist/static/media/FLOMAS_LEFEVRE_BETTINELLI.ff454d6ae0be105af5b1.pdf'));
  assert.deepEqual(readFileSync('dist/documents/academic_cv.pdf'), readFileSync('dist/documents/cv-academique-julien-soule.pdf'));
  assert.deepEqual(readFileSync('dist/static/media/academic_cv.5e008d22f16825f27be9.pdf'), readFileSync('dist/documents/cv-academique-julien-soule.pdf'));
});

test('publication sorting uses the translated paper type', () => {
  const fr = html('fr', 'publications');
  assert.ok(fr.includes('data-type="International Conference" data-sort-type="Conférence internationale"'));
  assert.ok(fr.includes('data-type="International Journal" data-sort-type="Revue internationale"'));
  assert.ok(fr.includes('data-type="Thesis" data-sort-type="Thèse"'));
  assert.ok(fr.includes('Thèse de doctorat'));
  assert.ok(fr.includes('Référence à vérifier'));
});
