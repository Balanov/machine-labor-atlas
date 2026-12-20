# State of Machine Labor · 04

Как проследить изменение с отметкой соавторства ИИ до релиза другого проекта

Anton N. Balanov · [ORCID 0000-0003-1891-1147](https://orcid.org/0000-0003-1891-1147) · 2026-12-19 · v0.4.0 · Пилот, не рецензирован

## Цепочки: 131 · Проекты-получатели: 33

В реестре 114 разных исходных коммитов из 10 проектов. В выпуске 0.3.0 было 120 цепочек, 103 исходных коммита и 22 получателя. Добавлено пар с ранее не встречавшимися исходными коммитами: 11. Повторов SHA внутри новой серии нет. Все адресаты этой серии — новые репозитории с разными идентификаторами владельцев GitHub.

В C-125 между релизом библиотеки и правкой scafctl прошло 8,6 дня, а между правкой и проверенным релизом — 294,6. У Infrahub (C-127) картина обратная: 314,9 дня и менее девяти часов. Это два разных интервала. Мы не искали самый ранний релиз каждого клиента и не измеряли время разработки.

| Источник | Коммитов | Получателей | Цепочек |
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

Различаем прямые переносы (99), исправления по диагностике Ruff (2) и статические обращения к API (30). На Sqruff приходится 75,6% всех цепочек. У 17 получателей один исходный коммит Chi. Рост разнообразия — результат целевого отбора, а не тренд отрасли.

## Выпуск 04 · Разные исходные коммиты

| ID | Исходная строка | API | Получатель · строка в теге | До правки, дни | До проверенного релиза, дни |
|:---|:---|:---|:---|---:|---:|
| C-121 | [PrefectHQ/fastmcp](https://github.com/PrefectHQ/fastmcp/blob/8bc31360e85b1192e78615f09fc525d57ff5c5f7/src/fastmcp/experimental/transforms/code_mode.py#L439) | CodeMode | [galaxyproject/galaxy-mcp](https://github.com/galaxyproject/galaxy-mcp/blob/28f299dad32984dfb158f2ee61cf703a93c97952/mcp-server-galaxy-py/src/galaxy_mcp/server.py#L281) | 56,8 | 34,2 |
| C-122 | [getkin/kin-openapi](https://github.com/getkin/kin-openapi/blob/713eff1d1285b8e4934b218ebf4757b3f00452d7/openapi3/schema_validation_settings.go#L103) | WithStringFormatValidator | [ostendorf-cloud/windkraft](https://github.com/ostendorf-cloud/windkraft/blob/ca492b039bbab43fcb8c6538c6994455643ccc6e/internal/httpserver/validation.go#L41) | 278,9 | 2,2 |
| C-123 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/35ebaa54ae30076f93c4beb1f7269004cf0e90be/mcp/tools.go#L719) | WithInputSchema | [mr-karan/logchef](https://github.com/mr-karan/logchef/blob/0fa99f90d28128eeef3d1ab65bc15bf6bd5013ed/internal/mcp/dashboards.go#L25) | 462,9 | 21,0 |
| C-124 | [PrefectHQ/fastmcp](https://github.com/PrefectHQ/fastmcp/blob/39f7b30a8bd944b8adc82fc9c3819af54e9bba86/src/fastmcp/tools/tool.py#L52) | ToolResult | [startreedata/mcp-pinot](https://github.com/startreedata/mcp-pinot/blob/988cad739f8966b315841606bdc7877533b82f62/mcp_pinot/observability.py#L95) | 463,3 | 71,8 |
| C-125 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/0510f0cd95df11a8f96c49849d96bcf69a3b3464/server/server.go#L415) | WithTaskCapabilities | [oakwood-commons/scafctl](https://github.com/oakwood-commons/scafctl/blob/2dce9761c3f92865cea9890657b1f54868e16fad/pkg/mcp/server.go#L773) | 8,6 | 294,6 |
| C-126 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/4d01ccd77ee681c37b0c9a2e7833ffd4f9d30d4c/client/transport/sse.go#L90) | WithEndpointTimeout | [Tencent/WeKnora](https://github.com/Tencent/WeKnora/blob/71c32af9273482e0dad013d0e3bea2f4d719516c/internal/mcp/client.go#L251) | 204,1 | 38,9 |
| C-127 | [PrefectHQ/fastmcp](https://github.com/PrefectHQ/fastmcp/blob/e117fa0fa32a207275965d4ce9abd87ed7bd8e62/src/fastmcp/server/middleware/rate_limiting.py#L92) | RateLimitingMiddleware | [opsmill/infrahub-mcp](https://github.com/opsmill/infrahub-mcp/blob/eae1e95bc5bf23e7c62aee5a84ae19955b26ca17/src/infrahub_mcp/middleware.py#L699) | 314,9 | 0,4 |
| C-128 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/f60537b99b2207846065c70d323c428cac3d8244/mcp/utils.go#L962) | GetTextFromContent | [Airgap-Castaways/deck](https://github.com/Airgap-Castaways/deck/blob/02a63abd595afb3a1b41479fdf5d7fcc2ad0d897/internal/askaugment/mcp/adapter.go#L720) | 161,9 | 79,2 |
| C-129 | [modelcontextprotocol/go-sdk](https://github.com/modelcontextprotocol/go-sdk/blob/c9317fb5b75328ca2faeaf8ea0e23a53c37de49f/mcp/protocol.go#L481) | SamplingMessageV2 | [standardbeagle/mcp-tui](https://github.com/standardbeagle/mcp-tui/blob/07b8320e8af880527fe925cb2ad9e722c8ab4444/internal/mcp/mrtr.go#L232) | 210,9 | 61,7 |
| C-130 | [mark3labs/mcp-go](https://github.com/mark3labs/mcp-go/blob/e395444514cf3fe4b281cbf06ff58daa5eca95dc/server/event_store.go#L74) | NewInMemoryEventStore | [ArvinLovegood/go-stock](https://github.com/ArvinLovegood/go-stock/blob/34fda207caf987d0db5b278a4913aa9d3750eca9/backend/localapi/mcp.go#L63) | 139,0 | 10,1 |
| C-131 | [vercel/ai](https://github.com/vercel/ai/blob/c73f2efb30f30de2774dc0d12f4fe5f74811ae05/packages/ai/src/transcribe/index.ts#L5) | experimental_streamTranscribe | [dtinth/vxbeamer](https://github.com/dtinth/vxbeamer/blob/e09cbc7688725ffe4e71345f8b68e8d6747513ec/packages/vxasr/src/providers/ai-gateway.ts#L53) | 91,8 | < 0,05 |

Две отметки соавторства. В C-129 и C-131 распознанные Git-трейлеры есть и в исходном коммите, и у получателя. Например, в C-131 библиотека Vercel AI SDK экспортировала экспериментальную функцию потоковой транскрибации. В vxasr появился её вызов, а через 126 секунд был опубликован проверенный релиз. Наличие двух отметок не доказывает автономного взаимодействия агентов. У остальных девяти пар не обнаружен подходящий трейлер получателя; это не означает отсутствия ИИ.

C-129 · [Claude Opus 4.6](https://github.com/modelcontextprotocol/go-sdk/commit/3cf9f9908d3f44cf9fd75d134c378687e6fb7996) → [Claude Opus 5.5](https://github.com/standardbeagle/mcp-tui/commit/392d23e728ced89f7a29c02a81725d931a44f7d7) · [v1.8.0](https://github.com/standardbeagle/mcp-tui/blob/07b8320e8af880527fe925cb2ad9e722c8ab4444/go.mod#L14)

C-131 · [Claude Fable 5](https://github.com/vercel/ai/commit/5c5c0f5f72d9e5fbb0fc3fe268ca221f0888b8da) → [Claude Opus 5.5 (1M context)](https://github.com/dtinth/vxbeamer/commit/4371c0ce1f2acc6a763960d58bcdb395f7a5cbad) · [ai@7.0.127](https://github.com/dtinth/vxbeamer/blob/e09cbc7688725ffe4e71345f8b68e8d6747513ec/pnpm-lock.yaml#L174)

Время считается в UTC от публикации исходного релиза на GitHub до времени коммитера у получателя, затем до публикации проверенного тега. Числа округлены до десятых долей суток, точные интервалы в секундах — в new-origins.csv. Снимок ограничен 19 декабря 2026 года включительно.

Отбор целевой, поиски не исчерпывающие. Сначала исключили полные SHA из снимка 0.3.0, включая P24 и отсев. Из нескольких подходящих получателей одного изменения выбрали по одному. Код сверяли с родителем в данном файле, а не со всей более ранней историей проекта. Проверили явный трейлер Co-authored-by, diff, достижимость обеих версий, строки по git blame, импорт и зависимость при правке и при выпуске. Даты публикаций и флаги форков получены из GitHub, не из Git.

Среди 11 новых примеров девять относятся к экосистеме MCP. В пяти случаях источник — mcp-go, в трёх — FastMCP. У C-121 класс CodeMode входит в экспериментальный API. В C-129 наблюдается создание структуры, а не вызов функции. Для C-130 псевдоверсия Go проверена по базовому тегу, времени и SHA. Уникальные коммиты не означают независимость наблюдений.

Повтор: node evidence/verify-origins.mjs paths.json. Образец карты Git-историй: evidence/origins.example.json. Сводка проверки: evidence/origin-verification.json. Репозитории третьих лиц в архив не включены.

## Выпуск 03 · 20 новых получателей

Поиск по именам новых функций в публичной истории и исходниках GitHub. В 20 из 36 отобранных репозиториев нашлись подходящие строки. У одного история прочитана не полностью; пропуски не означают отсутствия использования. Журнал решений — evidence/recipient-screen.json. [Locution](https://raw.githubusercontent.com/dpeterson01/locution/v0.1.52/README.md) исключён: авторы называют его форком Handy, хотя GitHub не ставит флаг fork. Включены 19 проектов, использующих API, плюс отдельно перепроверенный cibuildwheel. От каждого нового владельца взяли один проект и одну цепочку. Разные ID и отсутствие признака форка не гарантируют организационной или статистической независимости.

Для API проверены: исходная функция и отметка соавтора, выход исходного релиза до правки потребителя, добавленный вызов или передача обработчика, импорт в том же файле и зависимость в манифесте при правке и при выпуске. Хэш исходной правки должен быть предком закреплённой версии. Сверены номера строк и git blame в обоих тегах. Это статическое свидетельство, а не результат запуска, оценка вклада ИИ или дата первого внедрения во всём проекте.

C-101 · [astral-sh/ruff](https://github.com/astral-sh/ruff/blob/9d18ee9115f9cbb4c21478baa7c1fa2b46e0759c/crates/ruff_linter/src/rules/pylint/rules/missing_maxsplit_arg.rs#L152) → [pypa/cibuildwheel](https://github.com/pypa/cibuildwheel/commit/ade95b7be4eb83bbf4f4ef9f63e52516c9195803) · [v3.4.0](https://github.com/pypa/cibuildwheel/blob/ee02a1537ce3071a004a6b08c41e72f0fdc42d9a/cibuildwheel/selector.py#L78) · [PLC0207](https://github.com/pypa/cibuildwheel/blob/ade95b7be4eb83bbf4f4ef9f63e52516c9195803/.pre-commit-config.yaml#L17)

C-102 · [grpc/grpc-go](https://github.com/grpc/grpc-go/blob/c9ab42cdb0a2b3e7b9d5510ebbc999638ee41eb7/metadata/metadata.go#L368) → [tecnickcom/nurago](https://github.com/tecnickcom/nurago/commit/384a2d987ef09022ea191148c37e47ef67781766) · [v1.157.4](https://github.com/tecnickcom/nurago/blob/b31f11e7317f90af24e803c3c9b737a8a952c701/pkg/grpcclient/interceptor.go#L28) · [ValueFromOutgoingContext](https://github.com/tecnickcom/nurago/blob/384a2d987ef09022ea191148c37e47ef67781766/go.mod#L50)

C-120 · [colinhacks/zod](https://github.com/colinhacks/zod/blob/0a69bcb3d9554c6ec382ea9ba6b43c2421f3fa78/packages/zod/src/v4/classic/schemas.ts#L1673) → [knopki/memlens](https://github.com/knopki/memlens/commit/bbb929020ab9cc79edd7a9c920b108de68e8b1fb) · [v0.4.2](https://github.com/knopki/memlens/blob/0521493de0b09d7b6ae652fc051876f40b332641/packages/core/src/config/schema.ts#L80) · [exactPartial](https://github.com/knopki/memlens/blob/bbb929020ab9cc79edd7a9c920b108de68e8b1fb/packages/core/package.json#L38)

Воспроизведение: node evidence/verify-recipients.mjs paths.json. Передайте JSON-словарь «владелец/репозиторий → путь к локальной Git-истории с тегами» по образцу evidence/paths.example.json. Полные репозитории не вложены. Даты публикаций и идентификаторы зафиксированы при сборе.

## Исходная серия переносов SQLFluff → Sqruff

| Релиз Sqruff | Переносов | Версий SQLFluff |
|:---|---:|---:|
| [v0.41.0](https://github.com/quarylabs/sqruff/releases/tag/v0.41.0) | 84 | 8 |
| [v0.42.0](https://github.com/quarylabs/sqruff/releases/tag/v0.42.0) | 3 | 1 |
| [v0.44.0](https://github.com/quarylabs/sqruff/releases/tag/v0.44.0) | 10 | 1 |
| [v0.45.0](https://github.com/quarylabs/sqruff/releases/tag/v0.45.0) | 2 | 2 |

Из 99 переносов 84 попали в один выпуск v0.41.0. Это целевая серия наблюдений из одного процесса переноса. Нельзя оценивать по ней частоту распространения ИИ-кода или сравнивать агентов. Запись соавторства относится к исходному коммиту и не доказывает, что отмеченную строку написал именно ИИ.

## Что проверено в каждой паре

В коммите SQLFluff есть явная отметка ИИ. После выхода версии SQLFluff авторы Sqruff записали полный исходный SHA в сообщении и изменении .sqlfluff-sha. В обоих патчах есть изменения реализации и один и тот же добавленный фрагмент теста. Для обеих сторон проверены достижимость коммита из релизного тега, текст и происхождение строки через git blame. Тесты самих сторонних анализаторов не запускались: идентичность поведения не утверждается.

Отбор: из 161 совпадения полных SHA у 113 прослежены строки реализации в обоих проектах. У 102 дополнительно совпал фрагмент теста. Для целевого среза взяты 99 с наиболее длинным совпадающим примером, при равенстве — по SHA; три оставлены в резерве. Правило выбрано после просмотра кандидатов. C-001 проверен отдельно по диагностике и тегу, а не по прямой ссылке переноса.

Пример C-018: поддержка CAST в MySQL. [Изменение Python](https://github.com/sqlfluff/sqlfluff/commit/4a2175302b6ab9435af5f9683e4817466a10acb6) → [код в выпуске](https://github.com/sqlfluff/sqlfluff/blob/ec5ed61d83ae336c65c4c15396a23772ce9d2fcc/src/sqlfluff/dialects/dialect_mysql.py#L3251) → [указатель на оригинал](https://github.com/quarylabs/sqruff/blob/ac6999f9a93f03e27614a2616bfccd72e8a587b2/.sqlfluff-sha) → [правка на Rust](https://github.com/quarylabs/sqruff/commit/ac6999f9a93f03e27614a2616bfccd72e8a587b2) → [строка в выпуске Sqruff](https://github.com/quarylabs/sqruff/blob/aa4c5730d697794ffaf72a4c187d64522e5820c7/crates/lib-dialects/src/mysql.rs#L926). Совпавший пример: SELECT CAST(col AS UNSIGNED INTEGER);

Для повтора на локальных Git-историях с тегами: node evidence/verify.mjs PATH_SQLFLUFF PATH_SQRUFF. Реестр chains.csv содержит ссылки на коммиты, файлы, тесты и релизы. Решения по исключениям хранятся в traceSet.screening исходного снимка.

## Отдельная выборка P24: ссылки на версии

Точное указание версии или коммита есть в 185 из 240 отобранных патчей. В 184 случаях PR с такой записью принят не раньше публикации выпуска на GitHub (76,7%, 165 уникальных получателей). Только диапазон версий указан в 32 случаях. До релиза приняты 2 PR. Недостаточно данных для классификации ещё 22 наблюдений. Всего 204 внешних проекта.

## Один патч, три даты

Из 184 засчитанных PR 71 открыли до релиза, но приняли после. Если оставить тот же знаменатель и потребовать, чтобы и открытие PR состоялось не раньше публикации, получим 113 / 240 = 47,1%. Разница — 29,6 п. п. Это чувствительность к правилу отсечения, а не эффект ИИ.

[MLA-150](https://github.com/jpetrucciani/ruff-check/pull/199) содержит точное указание Ruff 0.15.11, но слияние опередило отметку выпуска на GitHub на 39 секунд. [MLA-102](https://github.com/na2na-p/StreamShuttle/pull/131) также принят раньше, причём ограничение <0.15.6 исключает саму целевую версию. Ни открытие, ни слияние не датируют добавление строки. Публикация пакета в другом реестре могла произойти раньше.

Главное ограничение: все PR заранее отобраны по упоминанию версии в заголовке. Доля отражает подтверждаемость таких упоминаний в этом срезе. Она не оценивает долю кода, написанного ИИ, распространённость инструмента, полезность правки, экономию времени или причинный эффект.

## По выпускам · 24 внешних проекта на строку

| Выпуск | Источник | В P24 | Диапазон | Рано | Неясно | P24 |
|:---|:---|---:|---:|---:|---:|---:|
| [Ruff 0.15.2](https://github.com/astral-sh/ruff/releases/tag/0.15.2) | [#23275](https://github.com/astral-sh/ruff/pull/23275) | 19 | 0 | 0 | 5 | 79,2% |
| [RuboCop 1.91.0](https://github.com/rubocop/rubocop/releases/tag/v1.91.0) | [#15670](https://github.com/rubocop/rubocop/pull/15670) | 13 | 10 | 0 | 1 | 54,2% |
| [Checkout 6.0.2](https://github.com/actions/checkout/releases/tag/v6.0.2) | [#2355](https://github.com/actions/checkout/pull/2355) | 24 | 0 | 0 | 0 | 100,0% |
| [pnpm 11.5.0](https://github.com/pnpm/pnpm/releases/tag/v11.5.0) | [#12040](https://github.com/pnpm/pnpm/pull/12040) | 22 | 0 | 0 | 2 | 91,7% |
| [Ruff 0.15.6](https://github.com/astral-sh/ruff/releases/tag/0.15.6) | [#23737](https://github.com/astral-sh/ruff/pull/23737) | 17 | 1 | 1 | 5 | 70,8% |
| [Checkout 6.0.3](https://github.com/actions/checkout/releases/tag/v6.0.3) | [#2414](https://github.com/actions/checkout/pull/2414) | 24 | 0 | 0 | 0 | 100,0% |
| [Ruff 0.15.11](https://github.com/astral-sh/ruff/releases/tag/0.15.11) | [#23583](https://github.com/astral-sh/ruff/pull/23583) | 17 | 3 | 1 | 3 | 70,8% |
| [RuboCop 1.92.0](https://github.com/rubocop/rubocop/releases/tag/v1.92.0) | [#15761](https://github.com/rubocop/rubocop/issues/15761) | 13 | 9 | 0 | 2 | 54,2% |
| [Ruff 0.15.14](https://github.com/astral-sh/ruff/releases/tag/0.15.14) | [#25152](https://github.com/astral-sh/ruff/pull/25152) | 19 | 5 | 0 | 0 | 79,2% |
| [pnpm 11.3.0](https://github.com/pnpm/pnpm/releases/tag/v11.3.0) | [#11826](https://github.com/pnpm/pnpm/pull/11826) | 16 | 4 | 0 | 4 | 66,7% |

## От предупреждения до поставки

В [Ruff #23275](https://github.com/astral-sh/ruff/pull/23275) указано участие Claude Opus 4.6. [Сравнение](https://github.com/astral-sh/ruff/pull/23275#issuecomment-3901640789) с включёнными правилами дало 7 новых предупреждений PLC0207 в 4 проектах и не выявило изменений в 52 других. Предупреждения не равны правкам. Три сообщения в Superset относятся к одной позиции.

В [Home Assistant](https://github.com/home-assistant/core/pull/168240) обновление с 0.15.1 сразу до 0.15.10 сопровождалось [двумя соответствующими исправлениями](https://github.com/home-assistant/core/pull/168240/commits/62bac02005d7ae743f529a62b60c33e7d0c9c7c7) в Roomba и Bang & Olufsen. Обе строки входят в [версию 2026.5](https://www.home-assistant.io/changelogs/core-2026.5/). Это наблюдаемое совпадение по файлам, операции и времени. Обновление включает и другие изменения; исключительное авторство и причинность не установлены.

C-101. В v0.2.0 правка cibuildwheel считалась совместимой, но не связанной с обновлением. [Коммит #2746](https://github.com/pypa/cibuildwheel/commit/ade95b7be4eb83bbf4f4ef9f63e52516c9195803) одновременно обновил Ruff 0.15.0 → 0.15.2 и добавил maxsplit=1 в ранее отмеченную строку selector.py. Правка сохранилась в [v3.4.0](https://github.com/pypa/cibuildwheel/releases/tag/v3.4.0). В проверенных тегах [Airflow](https://raw.githubusercontent.com/apache/airflow/3.2.2/providers/google/src/airflow/providers/google/cloud/utils/credentials_provider.py) и [Superset](https://raw.githubusercontent.com/apache/superset/6.1.0/superset/db_engine_specs/lint_metadata.py) выражения не изменились.

## Метод и ограничения

Выборка целевая. Десять изменений выбраны по явной пометке соавтора и связи с релизом через PR, задачу или совпадение текста changeset. Для каждого — первый экран до 100 публичных принятых PR GitHub, сортировка по времени создания по возрастанию, первые 24 разных репозитория. Интервалы не равны. Точные запросы, временные отметки и отобранные фрагменты сохранены в snapshot.json. Снимок не содержит полные репозитории.

P24 = число разных внешних репозиториев с точной записью в PR, принятом не раньше публикации / 24. Для объединённого среза — отношение сумм по парам. Источники: патчи .diff и список файлов GitHub (первая страница). Частично прочитано: 3. Недоступно: 0. Пропуски остаются в знаменателе. Проверка по строкам не заменяет запуск программы. Повторные проекты и выбранные даты исключают интерпретацию рейтинга инструментов.

У четырёх правок Ruff проведены отдельные сравнения, опубликованные самим проектом: stable — 7 сообщений, preview — 50. Режимы перекрываются. Для трёх stable-прогонов без изменений число проверенных проектов не указано: оно не восстановлено из preview. Прослеживание четырёх адресатов PLC0207 — отдельный разбор, не числитель P24.

Поиск извлекал до 120 относящихся к инструментам строк на PR. В снимке — до шести разных фрагментов с версией или SHA после фильтрации по имени файла. Длинные, посторонние и потенциально чувствительные строки опускались. В package.json запись pnpm без ключа packageManager не подтверждает точную фиксацию, а выражение с оператором диапазона отмечено только как ограничение. «Неясно» не означает отсутствия использования.

Граф: узлов — 841, направленных связей — 1256. Для повторения: node --test, затем node build.mjs. Команды SDK: node research.mjs. Для внешней проверки: разметить вслепую пары из audit.csv двумя экспертами, разрешить разногласия и сравнить с observations.csv. Приоритет — увеличить число независимо прослеженных исправлений и установить сопоставимые окна. Пока оценить мультипликатор труда нельзя.

## Контекст и статус

Смежные ресурсы: [AIDev](https://arxiv.org/abs/2602.09185) измеряет агентные запросы на изменения, [Crater](https://github.com/rust-lang/crater) сравнивает поведение зависимых проектов, [Protennoia](https://doi.org/10.5281/zenodo.24788059) разделяет показатели и контрольные прогоны. Их данные не входят в знаменатель P24.

Пилотная работа Антона Н. Баланова подготовлена с помощью ИИ. Независимая разметка и рецензирование не проводились. Пометка соавторства относится к коммиту в целом и не устанавливает авторство строки, запуск функции или причинность. Оригинальная подборка и доклады: CC BY 4.0; код атласа: MIT. У сторонних фрагментов и шрифтов свои лицензии.
