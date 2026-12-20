# State of Machine Labor · 04

Tracing AI-credited changes into other projects’ releases

Anton N. Balanov · [ORCID 0000-0003-1891-1147](https://orcid.org/0000-0003-1891-1147) · 2026-12-19 · v0.4.0 · Pilot · not peer reviewed

## 131 chains · 33 recipient projects

The registry covers 114 distinct upstream commits from 10 projects. Version 0.3.0 contained 120 chains, 103 source commits and 22 recipients. We added 11 pairs. Each has a distinct source SHA absent from the entire previous snapshot and a new recipient under a distinct GitHub owner ID.

In C-125, scafctl changed 8.6 days after upstream publication, but the inspected tag was published 294.6 days after the edit. Infrahub (C-127) shows the reverse: 314.9 days, then less than nine hours. These intervals measure different events. We did not establish each client’s first release with the change or measure development effort.

| Upstream | Commits | Recipients | Chains |
|:---|---:|---:|---:|
| astral-sh/ruff | 1 | 2 | 2 |
| sqlfluff/sqlfluff | 99 | 1 | 99 |
| grpc/grpc-go | 1 | 1 | 1 |
| go-chi/chi | 1 | 17 | 17 |
| colinhacks/zod | 1 | 1 | 1 |
| PrefectHQ/fastmcp | 3 | 3 | 3 |
| getkin/kin-openapi | 1 | 1 | 1 |
| mark3labs/mcp-go | 5 | 5 | 5 |
| modelcontextprotocol/go-sdk | 1 | 1 | 1 |
| vercel/ai | 1 | 1 | 1 |

Direct ports (99), Ruff diagnostic follow-ups (2) and static API uses (30) are counted separately. Sqruff accounts for 75.6% of all chains. Seventeen recipients share one Chi commit. The change in diversity reflects targeted sampling, not an industry trend.

## Edition 04 · Distinct source commits

| ID | Source line | API | Recipient · tagged line | To edit, days | To inspected release, days |
|:---|:---|:---|:---|---:|---:|
| C-121 | [PrefectHQ/fastmcp](https://github.com/PrefectHQ/fastmcp/blob/8bc31360e85b1192e78615f09fc525d57ff5c5f7/src/fastmcp/experimental/transforms/code_mode.py#L439) | CodeMode | [galaxyproject/galaxy-mcp](https://github.com/galaxyproject/galaxy-mcp/blob/28f299dad32984dfb158f2ee61cf703a93c97952/mcp-server-galaxy-py/src/galaxy_mcp/server.py#L281) | 56.8 | 34.2 |
| C-122 | [getkin/kin-openapi](https://github.com/getkin/kin-openapi/blob/713eff1d1285b8e4934b218ebf4757b3f00452d7/openapi3/schema_validation_settings.go#L103) | WithStringFormatValidator | [ostendorf-cloud/windkraft](https://github.com/ostendorf-cloud/windkraft/blob/ca492b039bbab43fcb8c6538c6994455643ccc6e/internal/httpserver/validation.go#L41) | 278.9 | 2.2 |
| C-123 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/35ebaa54ae30076f93c4beb1f7269004cf0e90be/mcp/tools.go#L719) | WithInputSchema | [mr-karan/logchef](https://github.com/mr-karan/logchef/blob/0fa99f90d28128eeef3d1ab65bc15bf6bd5013ed/internal/mcp/dashboards.go#L25) | 462.9 | 21.0 |
| C-124 | [PrefectHQ/fastmcp](https://github.com/PrefectHQ/fastmcp/blob/39f7b30a8bd944b8adc82fc9c3819af54e9bba86/src/fastmcp/tools/tool.py#L52) | ToolResult | [startreedata/mcp-pinot](https://github.com/startreedata/mcp-pinot/blob/988cad739f8966b315841606bdc7877533b82f62/mcp_pinot/observability.py#L95) | 463.3 | 71.8 |
| C-125 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/0510f0cd95df11a8f96c49849d96bcf69a3b3464/server/server.go#L415) | WithTaskCapabilities | [oakwood-commons/scafctl](https://github.com/oakwood-commons/scafctl/blob/2dce9761c3f92865cea9890657b1f54868e16fad/pkg/mcp/server.go#L773) | 8.6 | 294.6 |
| C-126 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/4d01ccd77ee681c37b0c9a2e7833ffd4f9d30d4c/client/transport/sse.go#L90) | WithEndpointTimeout | [Tencent/WeKnora](https://github.com/Tencent/WeKnora/blob/71c32af9273482e0dad013d0e3bea2f4d719516c/internal/mcp/client.go#L251) | 204.1 | 38.9 |
| C-127 | [PrefectHQ/fastmcp](https://github.com/PrefectHQ/fastmcp/blob/e117fa0fa32a207275965d4ce9abd87ed7bd8e62/src/fastmcp/server/middleware/rate_limiting.py#L92) | RateLimitingMiddleware | [opsmill/infrahub-mcp](https://github.com/opsmill/infrahub-mcp/blob/eae1e95bc5bf23e7c62aee5a84ae19955b26ca17/src/infrahub_mcp/middleware.py#L699) | 314.9 | 0.4 |
| C-128 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/f60537b99b2207846065c70d323c428cac3d8244/mcp/utils.go#L962) | GetTextFromContent | [Airgap-Castaways/deck](https://github.com/Airgap-Castaways/deck/blob/02a63abd595afb3a1b41479fdf5d7fcc2ad0d897/internal/askaugment/mcp/adapter.go#L720) | 161.9 | 79.2 |
| C-129 | [modelcontextprotocol/go-sdk](https://github.com/modelcontextprotocol/go-sdk/blob/c9317fb5b75328ca2faeaf8ea0e23a53c37de49f/mcp/protocol.go#L481) | SamplingMessageV2 | [standardbeagle/mcp-tui](https://github.com/standardbeagle/mcp-tui/blob/07b8320e8af880527fe925cb2ad9e722c8ab4444/internal/mcp/mrtr.go#L232) | 210.9 | 61.7 |
| C-130 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/e395444514cf3fe4b281cbf06ff58daa5eca95dc/server/event_store.go#L74) | NewInMemoryEventStore | [ArvinLovegood/go-stock](https://github.com/ArvinLovegood/go-stock/blob/34fda207caf987d0db5b278a4913aa9d3750eca9/backend/localapi/mcp.go#L63) | 139.0 | 10.1 |
| C-131 | [vercel/ai](https://github.com/vercel/ai/blob/c73f2efb30f30de2774dc0d12f4fe5f74811ae05/packages/ai/src/transcribe/index.ts#L5) | experimental_streamTranscribe | [dtinth/vxbeamer](https://github.com/dtinth/vxbeamer/blob/e09cbc7688725ffe4e71345f8b68e8d6747513ec/packages/vxasr/src/providers/ai-gateway.ts#L53) | 91.8 | < 0.05 |

Two-sided credit. In C-129 and C-131, both upstream and downstream commits contain recognized coauthor trailers. In C-131 the Vercel AI SDK exported an experimental streaming transcription function. The inspected release of vxasr was published 126 seconds after the downstream commit. Two credits do not prove autonomous agent interaction. The other nine downstream commits lack a recognized trailer, which does not imply the absence of AI.

C-129 · [Claude Opus 4.6](https://github.com/modelcontextprotocol/go-sdk/commit/3cf9f9908d3f44cf9fd75d134c378687e6fb7996) → [Claude Opus 5.5](https://github.com/standardbeagle/mcp-tui/commit/392d23e728ced89f7a29c02a81725d931a44f7d7) · [v1.8.0](https://github.com/standardbeagle/mcp-tui/blob/07b8320e8af880527fe925cb2ad9e722c8ab4444/go.mod#L14)

C-131 · [Claude Fable 5](https://github.com/vercel/ai/commit/5c5c0f5f72d9e5fbb0fc3fe268ca221f0888b8da) → [Claude Opus 5.5 (1M context)](https://github.com/dtinth/vxbeamer/commit/4371c0ce1f2acc6a763960d58bcdb395f7a5cbad) · [ai@7.0.127](https://github.com/dtinth/vxbeamer/blob/e09cbc7688725ffe4e71345f8b68e8d6747513ec/pnpm-lock.yaml#L174)

Times run from GitHub’s upstream release publication to the downstream committer timestamp and then to publication of the inspected release. We compare UTC instants and round days to one decimal. Exact seconds are in new-origins.csv. Cutoff: 19 December 2026 UTC, inclusive.

This is a purposive, non-exhaustive search. We excluded full SHAs found anywhere in the v0.3.0 snapshot, including P24 and screened-out candidates. We selected one recipient per qualifying source change. Novelty of the application line is checked against its parent file, not all earlier project history. Checks include a Git coauthor trailer, diffs, ancestry, release blame, imports and dependencies at edit and release. Publication dates and fork flags come from GitHub, not Git.

Nine of the 11 examples are in the MCP ecosystem, including five from mcp-go and three from FastMCP. C-121 uses the experimental CodeMode API; C-129 constructs a struct rather than calling a function. In C-130 the Go pseudo-version was checked against its base tag, timestamp and SHA. Distinct commits do not imply independent observations.

Replay: node evidence/verify-origins.mjs paths.json. See evidence/origins.example.json and evidence/origin-verification.json. Upstream and downstream Git histories are not bundled.

## Edition 03 · 20 additional recipients

We searched GitHub history and source for new symbols. Of 36 candidates, 20 had matching code. One history was incomplete. Missing evidence is not evidence of non-use. See evidence/recipient-screen.json. [Locution](https://raw.githubusercontent.com/dpeterson01/locution/v0.1.52/README.md) was excluded as a self-declared fork of Handy despite its GitHub flag. We retained 19 API consumers and a separately re-examined cibuildwheel case. One project and one chain per additional owner. Distinct IDs and non-fork flags do not establish organizational or statistical independence.

API-use evidence includes the credited declaration, a release preceding the client change, an added call or handler reference, a same-file import and a dependency manifest both at the change and the inspected release. We checked source ancestry in each declared dependency tag and release-line attribution on both sides. This is static evidence, not proof of execution, AI contribution size or the first adoption across the project.

C-101 · [astral-sh/ruff](https://github.com/astral-sh/ruff/blob/9d18ee9115f9cbb4c21478baa7c1fa2b46e0759c/crates/ruff_linter/src/rules/pylint/rules/missing_maxsplit_arg.rs#L152) → [pypa/cibuildwheel](https://github.com/pypa/cibuildwheel/commit/ade95b7be4eb83bbf4f4ef9f63e52516c9195803) · [v3.4.0](https://github.com/pypa/cibuildwheel/blob/ee02a1537ce3071a004a6b08c41e72f0fdc42d9a/cibuildwheel/selector.py#L78) · [PLC0207](https://github.com/pypa/cibuildwheel/blob/ade95b7be4eb83bbf4f4ef9f63e52516c9195803/.pre-commit-config.yaml#L17)

C-102 · [grpc/grpc-go](https://github.com/grpc/grpc-go/blob/c9ab42cdb0a2b3e7b9d5510ebbc999638ee41eb7/metadata/metadata.go#L368) → [tecnickcom/nurago](https://github.com/tecnickcom/nurago/commit/384a2d987ef09022ea191148c37e47ef67781766) · [v1.157.4](https://github.com/tecnickcom/nurago/blob/b31f11e7317f90af24e803c3c9b737a8a952c701/pkg/grpcclient/interceptor.go#L28) · [ValueFromOutgoingContext](https://github.com/tecnickcom/nurago/blob/384a2d987ef09022ea191148c37e47ef67781766/go.mod#L50)

C-120 · [colinhacks/zod](https://github.com/colinhacks/zod/blob/0a69bcb3d9554c6ec382ea9ba6b43c2421f3fa78/packages/zod/src/v4/classic/schemas.ts#L1673) → [knopki/memlens](https://github.com/knopki/memlens/commit/bbb929020ab9cc79edd7a9c920b108de68e8b1fb) · [v0.4.2](https://github.com/knopki/memlens/blob/0521493de0b09d7b6ae652fc051876f40b332641/packages/core/src/config/schema.ts#L80) · [exactPartial](https://github.com/knopki/memlens/blob/bbb929020ab9cc79edd7a9c920b108de68e8b1fb/packages/core/package.json#L38)

Replay: node evidence/verify-recipients.mjs paths.json. Supply an owner/repository → local Git history path mapping with tags, as in evidence/paths.example.json. Full repositories are not bundled. Publication times and repository identities are captured metadata.

## Original SQLFluff → Sqruff cohort

| Sqruff release | Ports | SQLFluff releases |
|:---|---:|---:|
| [v0.41.0](https://github.com/quarylabs/sqruff/releases/tag/v0.41.0) | 84 | 8 |
| [v0.42.0](https://github.com/quarylabs/sqruff/releases/tag/v0.42.0) | 3 | 1 |
| [v0.44.0](https://github.com/quarylabs/sqruff/releases/tag/v0.44.0) | 10 | 1 |
| [v0.45.0](https://github.com/quarylabs/sqruff/releases/tag/v0.45.0) | 2 | 2 |

Of the 99 ports, 84 reached v0.41.0. This is a purposive series from a single porting process. It cannot estimate AI-code prevalence or rank agents. The credit applies to the upstream commit, not to the authorship of a specific line.

## What was verified for each port

An AI credit is present in the SQLFluff commit. After its release, a distinct Sqruff commit includes the full source SHA in both the message and the .sqlfluff-sha change. Both patches change implementation code and add the same test fragment. For each side we checked ancestry, text and line-level attribution with git blame on the release commit. No third-party test suite was run; behavioral equivalence is not claimed.

Screening: 161 full-SHA links, 113 with retained implementation lines on both sides, 102 also sharing a test fragment. We retained 99 with the longest matching excerpts, breaking ties by SHA, and held out three. Selection was defined after inspecting candidates. C-001 is a separate diagnostic-and-release case, not a direct port.

Example C-018: MySQL CAST. [Python change](https://github.com/sqlfluff/sqlfluff/commit/4a2175302b6ab9435af5f9683e4817466a10acb6) → [released source](https://github.com/sqlfluff/sqlfluff/blob/ec5ed61d83ae336c65c4c15396a23772ce9d2fcc/src/sqlfluff/dialects/dialect_mysql.py#L3251) → [pointer](https://github.com/quarylabs/sqruff/blob/ac6999f9a93f03e27614a2616bfccd72e8a587b2/.sqlfluff-sha) → [Rust edit](https://github.com/quarylabs/sqruff/commit/ac6999f9a93f03e27614a2616bfccd72e8a587b2) → [released Rust line](https://github.com/quarylabs/sqruff/blob/aa4c5730d697794ffaf72a4c187d64522e5820c7/crates/lib-dialects/src/mysql.rs#L926). Shared example: SELECT CAST(col AS UNSIGNED INTEGER);

To replay against local Git histories with tags: node evidence/verify.mjs PATH_SQLFLUFF PATH_SQRUFF. See chains.csv for commits, files, tests and releases. Exclusions are in traceSet.screening in the frozen snapshot.

## Separate P24 sample: version references

An exact version or resolved commit was identified in 185 of 240 sampled patches. Of these, 184 PRs were merged at or after the GitHub release timestamp (76.7%, 165 unique recipients). Remaining categories: 32 ranges, 2 early merges and 22 unresolved. The sample covers 204 distinct external repositories.

## One patch, three clocks

In 71 of the 184 eligible matches, PRs were opened before release but merged later. Keeping the same denominator and also requiring that PRs opened at or after publication yields 113 / 240 = 47.1%. The 29.6 percentage point gap is sensitivity to the cutoff, not an AI effect.

[MLA-150](https://github.com/jpetrucciani/ruff-check/pull/199) pins Ruff 0.15.11 but was merged 39 seconds before its GitHub release. [MLA-102](https://github.com/na2na-p/StreamShuttle/pull/131) was early too, and its <0.15.6 constraint excludes the target itself. Neither PR timestamp dates an individual line. A registry may publish earlier than GitHub.

The titles were preselected to mention each version. The fraction measures how often such references can be corroborated here. It is not AI authorship prevalence, market share, feature use, utility, time saved, or a causal estimate.

## By release · 24 external projects per row

| Release | Source | Eligible | Range | Early | Unknown | P24 |
|:---|:---|---:|---:|---:|---:|---:|
| [Ruff 0.15.2](https://github.com/astral-sh/ruff/releases/tag/0.15.2) | [#23275](https://github.com/astral-sh/ruff/pull/23275) | 19 | 0 | 0 | 5 | 79.2% |
| [RuboCop 1.91.0](https://github.com/rubocop/rubocop/releases/tag/v1.91.0) | [#15670](https://github.com/rubocop/rubocop/pull/15670) | 13 | 10 | 0 | 1 | 54.2% |
| [Checkout 6.0.2](https://github.com/actions/checkout/releases/tag/v6.0.2) | [#2355](https://github.com/actions/checkout/pull/2355) | 24 | 0 | 0 | 0 | 100.0% |
| [pnpm 11.5.0](https://github.com/pnpm/pnpm/releases/tag/v11.5.0) | [#12040](https://github.com/pnpm/pnpm/pull/12040) | 22 | 0 | 0 | 2 | 91.7% |
| [Ruff 0.15.6](https://github.com/astral-sh/ruff/releases/tag/0.15.6) | [#23737](https://github.com/astral-sh/ruff/pull/23737) | 17 | 1 | 1 | 5 | 70.8% |
| [Checkout 6.0.3](https://github.com/actions/checkout/releases/tag/v6.0.3) | [#2414](https://github.com/actions/checkout/pull/2414) | 24 | 0 | 0 | 0 | 100.0% |
| [Ruff 0.15.11](https://github.com/astral-sh/ruff/releases/tag/0.15.11) | [#23583](https://github.com/astral-sh/ruff/pull/23583) | 17 | 3 | 1 | 3 | 70.8% |
| [RuboCop 1.92.0](https://github.com/rubocop/rubocop/releases/tag/v1.92.0) | [#15761](https://github.com/rubocop/rubocop/issues/15761) | 13 | 9 | 0 | 2 | 54.2% |
| [Ruff 0.15.14](https://github.com/astral-sh/ruff/releases/tag/0.15.14) | [#25152](https://github.com/astral-sh/ruff/pull/25152) | 19 | 5 | 0 | 0 | 79.2% |
| [pnpm 11.3.0](https://github.com/pnpm/pnpm/releases/tag/v11.3.0) | [#11826](https://github.com/pnpm/pnpm/pull/11826) | 16 | 4 | 0 | 4 | 66.7% |

## From diagnostics to a downstream release

[Ruff #23275](https://github.com/astral-sh/ruff/pull/23275) declares Claude Opus 4.6 participation. The [ecosystem comparison](https://github.com/astral-sh/ruff/pull/23275#issuecomment-3901640789) with all rules selected reported 7 additional PLC0207 diagnostics across 4 projects; 52 were unchanged. Diagnostics are not edits. Three Superset messages point to one position.

In [Home Assistant](https://github.com/home-assistant/core/pull/168240), the upgrade from 0.15.1 straight to 0.15.10 included [two corresponding edits](https://github.com/home-assistant/core/pull/168240/commits/62bac02005d7ae743f529a62b60c33e7d0c9c7c7) for Roomba and Bang & Olufsen. Both lines appear in [2026.5](https://www.home-assistant.io/changelogs/core-2026.5/). This is a documented match in location, operation and chronology. The upgrade spans multiple changes. Neither exclusive authorship nor causal necessity follows.

C-101. The v0.2.0 cibuildwheel match was provisional. [Commit #2746](https://github.com/pypa/cibuildwheel/commit/ade95b7be4eb83bbf4f4ef9f63e52516c9195803) upgraded Ruff from 0.15.0 to 0.15.2 and added maxsplit=1 at the flagged selector.py line. The change shipped in [v3.4.0](https://github.com/pypa/cibuildwheel/releases/tag/v3.4.0). The inspected [Airflow](https://raw.githubusercontent.com/apache/airflow/3.2.2/providers/google/src/airflow/providers/google/cloud/utils/credentials_provider.py) and [Superset](https://raw.githubusercontent.com/apache/superset/6.1.0/superset/db_engine_specs/lint_metadata.py) tags retain the original expressions.

## Method and limitations

Purposive sample: ten changes with explicit coauthor statements and release links via PR, issue, or matching changeset text. For each release we take the first 24 distinct repositories in the first page (up to 100 results) of a GitHub merged-PR title search, ascending by creation time. Windows differ. Exact queries, timestamps and selected evidence excerpts are frozen in snapshot.json, not full repositories.

P24 = distinct external repositories with an exact reference in a PR merged at or after publication / 24. Pooled: ratio of counts across pairs. Sources include .diff and GitHub file patches (first page). Partial: 3; unavailable: 0. Missing observations stay in the denominator. Line-based evidence does not imply execution. Repeated recipients and chosen windows preclude a tool performance ranking.

Four Ruff changes have maintainer-published comparisons: stable reports 7 diagnostics and preview 50. These modes overlap. Three zero-change stable runs give no project total; it is not imputed from preview. Following up the four PLC0207 recipients is a separate case study, not the numerator of P24.

Up to 120 tool-related lines were considered per PR; the snapshot keeps at most six distinct target excerpts after file filtering. Long, irrelevant and potentially sensitive lines were omitted. In package.json a bare pnpm key without packageManager is insufficient for a pin; a visible range operator only counts as a constraint. Unresolved does not imply non-use.

Graph: 841 nodes and 1256 directed links. Reproduce with node --test then node build.mjs. SDK examples: node research.mjs. Before external claims, have two reviewers blindly annotate audit.csv, adjudicate disagreements, then compare with observations.csv. Expand documented edits and standardize follow-up windows. A labor multiplier cannot yet be estimated.

## Context and status

Related work: [AIDev](https://arxiv.org/abs/2602.09185) studies agent-authored PRs, [Crater](https://github.com/rust-lang/crater) compares downstream projects, and [Protennoia](https://doi.org/10.5281/zenodo.24788059) separates metrics and controls. These are not P24 inputs.

An AI-assisted pilot by Anton N. Balanov. No independent annotation or peer review. A declared coauthor is a commit-level signal, not proof of line authorship, execution or causation. Original compilation and reports: CC BY 4.0; atlas code: MIT. Third-party excerpts and fonts retain their own terms.
