// Run from the repository root: node examples/recount.mjs
// No dependencies, network requests or external project execution.
import {readFileSync} from 'node:fs';
const rows = JSON.parse(readFileSync(new URL('../dist/chains.json',import.meta.url),'utf8'));
const count = sample => ({
  chains: sample.length,
  commits: new Set(sample.map(row => row.source_sha)).size,
  recipients: new Set(sample.map(row => row.target_repo)).size
});
console.log(JSON.stringify({
  all: count(rows),
  withoutSqruff: count(rows.filter(row => row.target_repo !== 'quarylabs/sqruff')),
  chi: count(rows.filter(row => row.source_repo === 'go-chi/chi'))
}, null, 2));
