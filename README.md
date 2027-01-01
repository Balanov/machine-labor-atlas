# Machine Labor Atlas

**Where does AI-assisted code go?** Follow 131 documented links from changes that credit AI to the released code of 33 other open-source projects. Click through to the exact lines on both sides.

<a href="https://raw.githubusercontent.com/Balanov/machine-labor-atlas/main/docs/readme/field-note.svg?inline=1"><img width="100%" src="https://raw.githubusercontent.com/Balanov/machine-labor-atlas/main/docs/readme/field-note.svg?inline=1" alt="Remove one project. 99 links disappear."></a>

<details>
<summary><strong>Where did the 99 links go? See the recount</strong></summary>

- One link pairs a source commit with a recipient project.
- 131 links span 114 source commits and 33 recipients. Sqruff accounts for 99 direct ports from SQLFluff.
- Excluding Sqruff leaves 32 links: 30 API uses and two diagnostic follow-ups across 32 projects.

This is a selected sample, not an estimate of AI use across all open source.

**[Inspect the 131 links](https://github.com/Balanov/machine-labor-atlas/blob/7d627361a4036d7a68a8752c28889882aee50df4/dist/chains.csv)**

</details>

**[Explore the live atlas](https://balanov.github.io/machine-labor-atlas/)** · [По-русски](https://balanov.github.io/machine-labor-atlas/ru/) · [Dataset and DOI](https://doi.org/10.5281/zenodo.25456607) · [CSV](dist/chains.csv) · [JSON](dist/chains.json) · [BibTeX](CITATION.bib)

[Anton N. Balanov](https://orcid.org/0000-0003-1891-1147) · v0.4.0 · 20 December 2026 · Research pilot · [CC BY 4.0 for the compilation](LICENSE-DATA.md)

## Try one example in a minute

The Vercel AI SDK added a way to turn live speech into text. About 92 days after the SDK release, another project added a call to that function. Both changes credit an AI co-author.

1. [See the function in the SDK](https://github.com/vercel/ai/blob/c73f2efb30f30de2774dc0d12f4fe5f74811ae05/packages/ai/src/transcribe/stream-transcribe.ts#L42).
2. [Find the call in the released code of vxasr](https://github.com/dtinth/vxbeamer/blob/e09cbc7688725ffe4e71345f8b68e8d6747513ec/packages/vxasr/src/providers/ai-gateway.ts#L53).
3. [Check the version selected for that package](https://github.com/dtinth/vxbeamer/blob/e09cbc7688725ffe4e71345f8b68e8d6747513ec/pnpm-lock.yaml#L174).

This establishes a link in source code. A co-author credit does not tell us which lines AI wrote, whether anyone ran the function or how much work it saved.

## Use the data

- **Teaching:** [Remove one recipient](https://balanov.github.io/machine-labor-atlas/#lab). Why do 131 links become 32? Compare with the [reproducible count](examples/recount.mjs).
- **Research:** [Read the field guide](DATA.md), [download the frozen dataset](https://zenodo.org/records/25456607/files/Machine-Labor-Atlas-Data-v0.4.0.zip?download=1) or [inspect the original Git revision](https://github.com/Balanov/machine-labor-atlas/tree/f303fe3afb03f613057589448aa3bd00dff25de1). The 11 most recent cases use [11 distinct new source commits](dist/new-origins.csv).
- **Developers:** [Open all 33 recipient projects](dist/recipients.csv), [browse the full graph](https://balanov.github.io/machine-labor-atlas/dist/index.html) or run the viewer offline by opening **dist/index.html** after downloading this repository.
- **Reading:** [Research brief in English](dist/State-of-Machine-Labor.md) · [Доклад на русском](dist/State-of-Machine-Labor.ru.md).

## Cite the dataset

Balanov, A. N. (2026). *Machine Labor Atlas: tracing machine-assisted software changes across projects* (Version 0.4.0) [Dataset]. Zenodo. [https://doi.org/10.5281/zenodo.25456607](https://doi.org/10.5281/zenodo.25456607)

Use the release DOI above when citing these results. The [concept DOI](https://doi.org/10.5281/zenodo.25456606) follows the latest version. Use the case ID alongside the citation for individual examples.

## What the numbers mean

| Layer | Unit and evidence | Scope |
|---|---|---:|
| Direct port | Explicit source SHA, changes in both implementations, shared test fragment and release-line origin | 99 |
| Diagnostic follow-up | A matching code edit and tool upgrade corresponding to a Ruff diagnostic | 2 |
| API use | A new reference in application code, a matching import and a dependency revision containing the source commit | 30 |
| P24, separate | Exact version or SHA in a preselected PR merged at or after the GitHub release | 184 / 240 |

A chain counts **one upstream commit × one downstream repository**. The 131 chains represent 114 distinct source commits in 10 upstream projects. Version 0.4 adds 11 previously absent full SHAs, one per new recipient: seven Go, three Python, one TypeScript. Nine of the eleven are in the MCP ecosystem. The 99 SQLFluff → Sqruff ports are one workflow, not 99 independent projects. These targeted observations do not estimate industry prevalence, causal impact or productivity.

[Edition 04 data and field definitions](DATA.md) · [Machine-readable citation](CITATION.cff)

## Reproduce locally

Use Node.js 20+; no npm installation is needed. Run from the repository root. The build rewrites generated files in dist, including the blank P24 audit form. Keep completed annotations elsewhere.

~~~sh
node --test
node build.mjs
node cli.mjs validate
node cli.mjs stats
node cli.mjs stats --json
node cli.mjs chains --query C-131
node cli.mjs recipients
~~~

When a query such as `node cli.mjs chains --query C-999` has no matches, the command exits successfully (status 0), writes an empty JSON array (`[]`) to stdout and prints “No chain matched the query.” to stderr. Scripts can keep parsing stdout as JSON.

To repeat the additional Git checks, supply trusted local copies of the listed public repositories with the relevant tags, ancestors and blobs. Full histories are not in this release. Paths in the example maps are relative to the working directory; adjust them to match your copies. The scripts read Git objects without checking out or running the third-party projects. The GitHub release times, publication flags and ownership data were collected separately from Git.

~~~sh
node evidence/verify-origins.mjs evidence/origins.example.json
node evidence/verify-recipients.mjs evidence/paths.example.json
node evidence/verify.mjs repos/sqlfluff/sqlfluff.git repos/quarylabs/sqruff.git
~~~

The [new receipt](evidence/origin-verification.json) covers C-121–C-131, including both the declaration and export for C-131. [Edition 03](evidence/recipient-verification.json) covers C-101–C-120. The [port replay](evidence/verification.json) covers C-002–C-100. C-001 has a separate documentary trail in the brief. These are programmatic checks, not independent human annotation. The search was purposive and is not a census.

## Attribution

This pilot was developed with AI assistance in search, code generation and drafting. [MIT](LICENSE) covers the original software. [CC BY 4.0 and exclusions](LICENSE-DATA.md) cover the original data compilation and reports. Third-party excerpts and bundled fonts retain their own terms.

`stats --json` explicitly selects machine-readable statistics. In the current CLI, plain `stats` already prints the same JSON; this option preserves that output, including chain, source-commit, upstream-project and recipient counts. It is supported only by `stats`.
