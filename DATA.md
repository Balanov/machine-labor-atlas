# Machine Labor Atlas · Data record 0.4.0

**Anton N. Balanov** · [ORCID](https://orcid.org/0000-0003-1891-1147) · cutoff 2026-12-19 23:59:59 UTC

The canonical evidence is in data/snapshot.json. The derived tables in dist use UTF-8 (CSV with BOM, quoted fields and formula protection); JSON preserves original text. Each ID denotes an observation, not an AI-generated line. Times include UTC offsets. Source-code changes in other repositories, not installs or users, are observed.

- **chains.json / chains.csv**: C-001–C-131. Use source_sha and target_repo as the analysis key. source_at and target_at are committer instants. The published fields are GitHub release times. Patch-line and release-line URLs identify separate Git objects. batch distinguishes the 100 baseline rows, 20 recipient-expansion rows and 11 distinct-origin rows. Published tags are inspected witnesses, not necessarily the first release with a change.
- **new-origins.json / new-origins.csv**: C-121–C-131. The full source SHA is absent from the entire previous snapshot, including screening and P24. language and form describe the application binding. For TypeScript the public export and function declaration differ; source_definition links the latter. Imports and dependency evidence are given at edit and release. For a uv lock entry the adjacent package name is retained in the snapshot; the pnpm importer and package declaration are also recorded. edit_lag_seconds = target_at − source_published; ship_lag_seconds = target_published − target_at. release_gap_days floors the total, not the two intervals separately.
- **agent** denotes recognized upstream credit. credit_checked = both marks the new 11 rows checked on both sides. Empty target_credit on such a row means no matching trailer was recognized, not that AI was absent. Other rows are out of scope for this comparison. C-129 and C-131 have credits at both ends. A trailer applies to a commit, not necessarily to the cited line.
- **recipients.csv**: one row per downstream public repository and a representative link. Distinct GitHub owner IDs and non-fork flags do not prove organizational independence.
- **observations.csv**: separate, frozen P24 pilot (240 observations, 204 external projects, 184 eligible pins). audit.csv is a blank form, not human labels. P24 must not be added to the 131 chains.
- **graph.json / metrics.json**: typed links and descriptive counts. Count chains by ID rather than graph edges. The original followups array preserves an older classification; C-101 supersedes the earlier cibuildwheel verdict in the derived view.
- **evidence**: frozen replay results, selected screening records and release metadata. The three results have different scopes. Git replay for C-121–C-131 checks 23 tagged lines (including one extra export/declaration pair) and 22 dependency bindings. Third-party source trees are not bundled. The search is not exhaustive, and rejected or inaccessible candidates cannot be treated as negative observations.

## Follow one chain: C-131

C-131 is an `api-use` observation linking `vercel/ai` to `dtinth/vxbeamer`. Start with the frozen row, from the repository root (Node.js; no install step):

```sh
node cli.mjs chains --query C-131
node cli.mjs validate
```

The first command prints one JSON row. These lines identify the example:

```text
"id": "C-131",
"kind": "api-use",
"source_repo": "vercel/ai",
"target_repo": "dtinth/vxbeamer",
```

Read the two release-line witnesses in that row:

1. [Upstream public export](https://github.com/vercel/ai/blob/c73f2efb30f30de2774dc0d12f4fe5f74811ae05/packages/ai/src/transcribe/index.ts#L5): the AI SDK exposes `experimental_streamTranscribe`.
2. [Downstream provider call](https://github.com/dtinth/vxbeamer/blob/e09cbc7688725ffe4e71345f8b68e8d6747513ec/packages/vxasr/src/providers/ai-gateway.ts#L53): the provider calls that API. The row also records the shipped import and the locked dependency, `ai@7.0.127`.

Use the full SHA URLs to inspect the recorded Git objects rather than today's default branches. `source_patch_line` and `target_patch_line` refer to the introducing changes; `source_line` and `target_line` refer to the inspected releases. They are separate witnesses. The second command validates the local snapshot structure; it does not independently replay the linked repositories.

This observation supports a source-level API-use link with recorded release and dependency evidence. It is not evidence of copied implementation, a count of AI-written lines, proof that someone ran the function, or a measurement of users or labor saved. Commit-level co-author credit does not attribute a particular line. The frozen, purposively selected dataset is not a census or an independent human annotation.

For methods, limitations and examples read dist/State-of-Machine-Labor.md or dist/State-of-Machine-Labor.ru.md. The analysis and text were prepared with AI assistance. No independent human coding or peer review has been carried out. Original compilation and reports: CC BY 4.0; see LICENSE-DATA.md for exceptions and attribution.
