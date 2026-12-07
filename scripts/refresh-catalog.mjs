#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoDir = path.resolve(scriptDir, '..');
const sourceDir = process.argv[2] || path.resolve(repoDir, '..', 'calc', 'data', 'calculators');
if (!fs.existsSync(sourceDir)) {
  console.error(`Calculator source directory not found: ${sourceDir}`);
  process.exit(1);
}

const records = fs.readdirSync(sourceDir)
  .filter(name => name.endsWith('.json'))
  .map(name => {
    const source = JSON.parse(fs.readFileSync(path.join(sourceDir, name), 'utf8'));
    const english = source.i18n?.en || {};
    return {
      slug: source.slug,
      category: source.category,
      title: english.title || source.slug,
      description: english.description || english.intro || '',
      url: `https://calcdelta.com/${source.slug}/`,
      inputs: (source.inputs || []).length
    };
  })
  .sort((a, b) => a.title.localeCompare(b.title, 'en'));

const output = path.join(repoDir, 'data', 'calculators.json');
fs.writeFileSync(output, `${JSON.stringify(records)}\n`);
const count = records.length;
const categories = new Set(records.map(record => record.category)).size;
const readme = path.join(repoDir, 'README.md');
const index = path.join(repoDir, 'index.html');
const readmeText = fs.readFileSync(readme, 'utf8')
  .replace(/\d+ free online calculators across \d+ categories/, `${count} free online calculators across ${categories} categories`)
  .replace(/Browse all \d+ calculator categories/, `Browse all ${categories} calculator categories`)
  .replace(/lists \d+ English calculators across \d+ categories/, `lists ${count} English calculators across ${categories} categories`);
const indexText = fs.readFileSync(index, 'utf8')
  .replace(/index of \d+ free online calculators/, `index of ${count} free online calculators`)
  .replace(/(<div class="art-sticker"><span>)\d+/, (_, prefix) => prefix + count)
  .replace(/(id="total-count">)\d+/, (_, prefix) => prefix + count)
  .replace(/( — )\d+ CATEGORIES/, (_, prefix) => prefix + categories + ' CATEGORIES');
fs.writeFileSync(readme, readmeText);
fs.writeFileSync(index, indexText);
console.log(`Updated ${count} calculator records and directory counts across ${categories} categories.`);
