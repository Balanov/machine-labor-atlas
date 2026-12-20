# Machine Labor Atlas

**Which changes in AI-credited commits can be followed into a different project's released source?**

[Anton N. Balanov](https://orcid.org/0000-0003-1891-1147) · v0.4.0 · Evidence cutoff: 19 December 2026 UTC · Research pilot, not peer reviewed

[English brief](dist/State-of-Machine-Labor.md) · [Доклад на русском](dist/State-of-Machine-Labor.ru.md) · [11 new pairs](dist/new-origins.csv) · [All 131 chains](dist/chains.csv) · [33 recipients](dist/recipients.csv)

Download the repository and open **dist/index.html** in a browser. The bilingual viewer is self-contained; following links to the source repositories requires internet access. Choose **New SHAs** to explore 11 distinct source changes or **Both credits · 04** to see the two cases with recognized coauthor trailers on both ends.

## One case you can inspect

In C-131 a [Vercel AI SDK change](https://github.com/vercel/ai/commit/5c5c0f5f72d9e5fbb0fc3fe268ca221f0888b8da) introduced a [streaming transcription function](https://github.com/vercel/ai/blob/c73f2efb30f30de2774dc0d12f4fe5f74811ae05/packages/ai/src/transcribe/stream-transcribe.ts#L42) and [exported it under an experimental alias](https://github.com/vercel/ai/blob/c73f2efb30f30de2774dc0d12f4fe5f74811ae05/packages/ai/src/transcribe/index.ts#L5). Another project [imported the alias](https://github.com/dtinth/vxbeamer/blob/4371c0ce1f2acc6a763960d58bcdb395f7a5cbad/packages/vxasr/src/providers/ai-gateway.ts#L2) and [called it](https://github.com/dtinth/vxbeamer/blob/e09cbc7688725ffe4e71345f8b68e8d6747513ec/packages/vxasr/src/providers/ai-gateway.ts#L53) in vxasr. The [package-specific lock entry](https://github.com/dtinth/vxbeamer/blob/e09cbc7688725ffe4e71345f8b68e8d6747513ec/pnpm-lock.yaml#L174) pins ai@7.0.127. The [downstream commit](https://github.com/dtinth/vxbeamer/commit/4371c0ce1f2acc6a763960d58bcdb395f7a5cbad) and the upstream commit both carry AI credits. Those trailers do not reveal who wrote the individual lines or whether the function ran.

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
node cli.mjs chains --query C-131
node cli.mjs recipients
~~~

To repeat the additional Git checks, supply trusted local copies of the listed public repositories with the relevant tags, ancestors and blobs. Full histories are not in this release. Paths in the example maps are relative to the working directory; adjust them to match your copies. The scripts read Git objects without checking out or running the third-party projects. The GitHub release times, publication flags and ownership data were collected separately from Git.

~~~sh
node evidence/verify-origins.mjs evidence/origins.example.json
node evidence/verify-recipients.mjs evidence/paths.example.json
node evidence/verify.mjs repos/sqlfluff/sqlfluff.git repos/quarylabs/sqruff.git
~~~

The [new receipt](evidence/origin-verification.json) covers C-121–C-131, including both the declaration and export for C-131. [Edition 03](evidence/recipient-verification.json) covers C-101–C-120. The [port replay](evidence/verification.json) covers C-002–C-100. C-001 has a separate documentary trail in the brief. These are programmatic checks, not independent human annotation. The search was purposive and is not a census.

## Attribution

Cite the version you used: Balanov, A. N. (2026). *Machine Labor Atlas: tracing machine-assisted software changes across projects* (v0.4.0). This pilot was developed with AI assistance in search, code generation and drafting. [MIT](LICENSE) covers the original software. [CC BY 4.0 and exclusions](LICENSE-DATA.md) cover the original data compilation and reports. Third-party excerpts and bundled fonts retain their own terms.
