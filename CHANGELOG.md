# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

### [2.4.1](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.4.0...v2.4.1) (2026-04-23)


### Features

* implement channel management screen with CRUD capabilities and provider catalog ([952232a](https://github.com/3CorpDev/3corp-chatbot-admin/commit/952232aaa9a390ebcd743d45e7b8b093f94a90ad))

## [2.4.0](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.3.1...v2.4.0) (2026-04-23)


### Features

* implement InboxScreen with real-time socket.io chat, queue management, and operator status tracking ([90fed40](https://github.com/3CorpDev/3corp-chatbot-admin/commit/90fed4073cfc126a6d0f112b1bbd694445754c42))
* implement visual flow editor with custom nodes and drag-and-drop sidebar using React Flow ([eb0e1c1](https://github.com/3CorpDev/3corp-chatbot-admin/commit/eb0e1c1f497fb9e6b96cae6a9448b26a9deb64e0))

### [2.3.1](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.3.0...v2.3.1) (2026-04-23)


### Features

* add queue management screen and service to handle department configuration and operator assignments ([350c391](https://github.com/3CorpDev/3corp-chatbot-admin/commit/350c391b9eba156d9c475b394134308868ae83bc))
* implement queues management service and UI for list, create, update, and delete operations ([e43201d](https://github.com/3CorpDev/3corp-chatbot-admin/commit/e43201d9003a825f5f33b039131ed07f19567873))

## [2.3.0](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.2.4...v2.3.0) (2026-04-23)


### Features

* add activity log and operator session report views with CSV export functionality ([febbc93](https://github.com/3CorpDev/3corp-chatbot-admin/commit/febbc9366ce4822c8dedf75ac63af87d227d992b))
* implement traceability view to track and analyze flow abandonment points and session transcripts ([53cdf56](https://github.com/3CorpDev/3corp-chatbot-admin/commit/53cdf564d3819c56b82bef7171b8e523ea535d71))

### [2.2.4](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.2.3...v2.2.4) (2026-04-22)


### Features

* implement queues management service and CRUD screen for departments ([7edb22e](https://github.com/3CorpDev/3corp-chatbot-admin/commit/7edb22ef9767ee8df888b8c522385e61cfca5801))

### [2.2.3](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.2.2...v2.2.3) (2026-04-22)


### Features

* implement channels management screen with CRUD capabilities and provider integration catalog ([be795db](https://github.com/3CorpDev/3corp-chatbot-admin/commit/be795dbe52e05b3e9c50d76c387d86d701476f46))

### [2.2.2](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.2.1...v2.2.2) (2026-04-22)


### Features

* add UI screens for managing pause reasons and associated queues ([834ed1f](https://github.com/3CorpDev/3corp-chatbot-admin/commit/834ed1f0c92cfc002356e60529a6b7d76cb98b14))
* implement Inbox screen with real-time socket messaging and operator status management ([cdfd6c7](https://github.com/3CorpDev/3corp-chatbot-admin/commit/cdfd6c7e4a52e3eb00c7aa68c28bcd2755292eb7))
* implement visual flow editor using React Flow and custom node components ([3d5f5bb](https://github.com/3CorpDev/3corp-chatbot-admin/commit/3d5f5bbcffcc6b1c7e1ad23bbbe2442438bf6aef))

### [2.2.1](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.2.0...v2.2.1) (2026-04-22)


### Features

* implement pause reasons management screen and update husky hook configuration ([84e9683](https://github.com/3CorpDev/3corp-chatbot-admin/commit/84e96836492853eb36e85f6239a028be99c08c99))
* improve queue management and replace browser confirms with custom modals ([7118e91](https://github.com/3CorpDev/3corp-chatbot-admin/commit/7118e917f9bb988b72e2b8d4252e1e26f6f1428b))


### Bug Fixes

* update queue data fetching and rendering to handle paginated response structure ([1f264c3](https://github.com/3CorpDev/3corp-chatbot-admin/commit/1f264c38fe91776bb396d23458283a2738c7c4dc))

## [2.2.0](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.1.7...v2.2.0) (2026-04-20)


### Features

* implemented UI for advanced queue management and post-tabulation actions ([7fc21d3](https://github.com/3CorpDev/3corp-chatbot-admin/commit/7fc21d3309969756020f21efd24d0f879bfe5de1))
* **pause-management:** add pause reasons management screen and sidebar link ([5c73c0d](https://github.com/3CorpDev/3corp-chatbot-admin/commit/5c73c0d9cb6de4995c56530ff4dcd917a98eb628))
* **pause-management:** implement dynamic pause menu and persistent countdown UI ([a1d8ea0](https://github.com/3CorpDev/3corp-chatbot-admin/commit/a1d8ea09b6d4004353cae03d06d189924c17266a))
* **queues:** enhance department settings with advanced rules and real-time positioning feedback ([a459785](https://github.com/3CorpDev/3corp-chatbot-admin/commit/a459785e11ee952d3b38d924994e4a801e5106bb))
* **reports:** implement supervisor pause reason selection and real-time status alerts ([908c011](https://github.com/3CorpDev/3corp-chatbot-admin/commit/908c01142c3910eee699d8a53c4a58fb848e7d0f))


### Bug Fixes

* **inbox:** redesign to chatwoot style and fix socket reconnection loop ([e0d3dfd](https://github.com/3CorpDev/3corp-chatbot-admin/commit/e0d3dfd9705582580afb0684fb4188263022e064))

### [2.1.7](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.1.6...v2.1.7) (2026-04-16)


### Features

* implement server-side pagination for bots, channels, templates, and queues across screens ([42d1dba](https://github.com/3CorpDev/3corp-chatbot-admin/commit/42d1dbabc93de43a15c786d8ea2baf9f1339f08d))

### [2.1.6](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.1.5...v2.1.6) (2026-04-16)


### Features

* add socket-based operator status update functionality to report screen ([1219597](https://github.com/3CorpDev/3corp-chatbot-admin/commit/121959710e56b6d0ec89ec5b5887e8203195d539))

### [2.1.5](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.1.4...v2.1.5) (2026-04-16)


### Features

* implement NavigationGuard for session security and optimize Docker build with cache mounts ([4765648](https://github.com/3CorpDev/3corp-chatbot-admin/commit/47656488a2070f2f5bd83eebdcaf5685f98e7783))

### [2.1.4](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.1.3...v2.1.4) (2026-04-16)


### Features

* migrate monitoring group from static list to dynamic sidebar component implementation ([e0cd305](https://github.com/3CorpDev/3corp-chatbot-admin/commit/e0cd3054b948d83107ef72d9e8e0c9125e9831ce))

### [2.1.3](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.1.2...v2.1.3) (2026-04-15)


### Features

* add global ticket listener with notification sound in inbox screen ([2b09e7b](https://github.com/3CorpDev/3corp-chatbot-admin/commit/2b09e7b7f7a9e471d931f8adf66c21cffe489a84))

### [2.1.2](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.1.1...v2.1.2) (2026-04-15)


### Features

* add logout button to inbox screen sidebar using closeAuth hook ([bbfe4ea](https://github.com/3CorpDev/3corp-chatbot-admin/commit/bbfe4eada35147b5de9943a602886fbf177cd723))

### [2.1.1](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.1.0...v2.1.1) (2026-04-15)


### Features

* add real-time operator, queue, and productivity monitoring screens with navigation support ([62d7615](https://github.com/3CorpDev/3corp-chatbot-admin/commit/62d76150fa0bde6dbbfee5e09c1a82b2c9839429))

## [2.1.0](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.48...v2.1.0) (2026-04-15)


### Features

* implement ticket status management, file uploads, typing indicators, and notification settings in inbox screen ([7932d49](https://github.com/3CorpDev/3corp-chatbot-admin/commit/7932d4980b65eb8d9c6df88f9dde498a53545cbd))

### [2.0.48](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.47...v2.0.48) (2026-04-14)

### [2.0.47](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.46...v2.0.47) (2026-04-14)

### [2.0.46](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.45...v2.0.46) (2026-04-14)


### Features

* enable campaign reports and add detailed export and event distribution visualization ([ac74e9d](https://github.com/3CorpDev/3corp-chatbot-admin/commit/ac74e9d1fe5bb61e362da9858480d649b758ad0b))


### Bug Fixes

* handle object types in report chart labels and table identifiers by stringifying them ([51ae5c0](https://github.com/3CorpDev/3corp-chatbot-admin/commit/51ae5c03f5d0dafc11f84a240b06f42518816b27))

### [2.0.45](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.44...v2.0.45) (2026-04-14)


### Bug Fixes

* handle non-object event types and missing event arrays in campaign list rendering ([eb68f2e](https://github.com/3CorpDev/3corp-chatbot-admin/commit/eb68f2ec69612e011fb1e92fe02d1e793324d50b))

### [2.0.44](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.43...v2.0.44) (2026-04-14)


### Features

* update campaign event display to include both name and value in list and CSV export ([2d2dd1c](https://github.com/3CorpDev/3corp-chatbot-admin/commit/2d2dd1c23cd05b13fbc046d627d8b3712dc249a3))

### [2.0.43](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.42...v2.0.43) (2026-04-14)


### Features

* add configuration UI for REPORT_EVENT nodes in flow editor ([fdaf5a6](https://github.com/3CorpDev/3corp-chatbot-admin/commit/fdaf5a6a4aa3500a955b6f7e962be38317884e99))

### [2.0.42](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.41...v2.0.42) (2026-04-14)


### Features

* add campaign report retrieval and display in details modal ([98212bd](https://github.com/3CorpDev/3corp-chatbot-admin/commit/98212bd55f051ebcbf49b5d2ed4415da29125687))

### [2.0.41](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.40...v2.0.41) (2026-04-14)


### Features

* add error handling for campaign creation and update campaign summary UI layout ([aa1f275](https://github.com/3CorpDev/3corp-chatbot-admin/commit/aa1f275f021d85420c1f82731fa7a473fdd4ea45))

### [2.0.40](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.39...v2.0.40) (2026-04-14)


### Features

* add validation and mapping preview for phone column selection in campaign creation ([6f6f6b0](https://github.com/3CorpDev/3corp-chatbot-admin/commit/6f6f6b053436f3751001fc08f3b0e46abb5dcee6))

### [2.0.39](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.38...v2.0.39) (2026-04-14)

### [2.0.38](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.37...v2.0.38) (2026-04-14)


### Features

* add scheduling support for campaigns with optional date and time selection ([5356914](https://github.com/3CorpDev/3corp-chatbot-admin/commit/53569147e962021e1bdeb8d440c510a21d434489))

### [2.0.37](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.36...v2.0.37) (2026-04-14)

### [2.0.36](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.35...v2.0.36) (2026-04-14)


### Features

* add organizationId to CreateCampaignPayload and campaign creation flow ([42afb09](https://github.com/3CorpDev/3corp-chatbot-admin/commit/42afb091c24c7694589d911c681257cb5697cd70))

### [2.0.35](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.34...v2.0.35) (2026-04-13)


### Features

* scope campaign retrieval by organizationId in service and list screen ([cbdde75](https://github.com/3CorpDev/3corp-chatbot-admin/commit/cbdde7523f0852cf8cd8dcb91c2cf05654e0eb4a))

### [2.0.34](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.33...v2.0.34) (2026-04-13)


### Features

* implement delete functionality for organizations and campaigns, and add recipient count to campaign model ([6a8eec2](https://github.com/3CorpDev/3corp-chatbot-admin/commit/6a8eec27ccfb11451bf26d71e170f8639b603b05))

### [2.0.33](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.32...v2.0.33) (2026-04-13)

### [2.0.32](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.31...v2.0.32) (2026-04-13)


### Features

* implement paginated campaign list and add modal for viewing campaign details ([ba924b0](https://github.com/3CorpDev/3corp-chatbot-admin/commit/ba924b004b08f3161d3e95519a819390e4da2f6c))

### [2.0.31](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.30...v2.0.31) (2026-04-13)

### [2.0.30](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.29...v2.0.30) (2026-04-13)


### Features

* implement custom busiest hours chart and update report navigation and type safety ([84a2186](https://github.com/3CorpDev/3corp-chatbot-admin/commit/84a2186c8ca7e9a9c91084ce8cecaba2f59e3c56))

### [2.0.29](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.28...v2.0.29) (2026-04-13)

### [2.0.28](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.27...v2.0.28) (2026-04-13)


### Features

* add operator support and status filtering to traceability view and update report navigation ([2979793](https://github.com/3CorpDev/3corp-chatbot-admin/commit/29797938d8a7c4a08631a5100eef174b754f2044))

### [2.0.27](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.26...v2.0.27) (2026-04-10)


### Features

* enhance AI flow nodes with model selection, security & advanced parameters ([50e0fc9](https://github.com/3CorpDev/3corp-chatbot-admin/commit/50e0fc95400e026b7861ebeab0deab9806355df5))

### [2.0.26](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.25...v2.0.26) (2026-04-10)


### Features

* redesign organizations list screen with loading states and modern UI components ([7ba4bc0](https://github.com/3CorpDev/3corp-chatbot-admin/commit/7ba4bc0cd972f5f2c4d854be689a529dfa225f8c))


### Bug Fixes

* update prepare script to prevent husky errors in non-git environments ([aeba834](https://github.com/3CorpDev/3corp-chatbot-admin/commit/aeba8347de41a021147ff587f7ca85a0fec5ffa1))

### [2.0.25](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.24...v2.0.25) (2026-04-10)


### Features

* global premium light mode overhaul (glassmorphism UI) ([595b1ba](https://github.com/3CorpDev/3corp-chatbot-admin/commit/595b1ba10560c0329207c3a2f7edd545d63c0eff))


### Bug Fixes

* restore missing closing brace in ReportsScreen ([22d68a5](https://github.com/3CorpDev/3corp-chatbot-admin/commit/22d68a5901efa400aa8c4257471ec5357e5f381b))

### [2.0.24](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.23...v2.0.24) (2026-04-10)


### Features

* **flow-editor:** implement AI nodes and Business Hours UI ([029252e](https://github.com/3CorpDev/3corp-chatbot-admin/commit/029252e14b3f45676a23757b584979e90399ac5e))

### [2.0.23](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.22...v2.0.23) (2026-04-09)


### Features

* refactor channel management to support multiple providers via a catalog-based modal and updated service integration. ([07632fd](https://github.com/3CorpDev/3corp-chatbot-admin/commit/07632fd4eee7c9f98ff746eb0f567b9151baf679))

### [2.0.22](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.21...v2.0.22) (2026-04-09)


### Features

* add configuration UI for DROP nodes and support comma-separated values in input fields ([f493632](https://github.com/3CorpDev/3corp-chatbot-admin/commit/f49363269e107f1c1291221fef4df754b0b7a08a))

### [2.0.21](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.20...v2.0.21) (2026-04-09)


### Bug Fixes

* correct avatar URL construction by stripping /admin from the base API path ([53133e0](https://github.com/3CorpDev/3corp-chatbot-admin/commit/53133e06b9824dd5f824e503bf507a5698794aa7))

### [2.0.20](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.19...v2.0.20) (2026-04-09)


### Features

* add bot avatar upload functionality and update bot type definition ([71691c2](https://github.com/3CorpDev/3corp-chatbot-admin/commit/71691c228d152383076760c8599e1004b98eadd3))

### [2.0.19](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.18...v2.0.19) (2026-04-09)


### Features

* inject app version from package.json and add logout functionality to admin layout ([5790a52](https://github.com/3CorpDev/3corp-chatbot-admin/commit/5790a529c72c634954ba80922ea11a61bcdfe1ff))

### [2.0.18](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.17...v2.0.18) (2026-04-09)

### [2.0.17](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.16...v2.0.17) (2026-04-02)


### Features

* handle direct database integration UI and query preview ([664a641](https://github.com/3CorpDev/3corp-chatbot-admin/commit/664a6414ca1f864e5720eaebd4cb23d07c83cf83))

### [2.0.16](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.15...v2.0.16) (2026-04-02)


### Features

* queue management UI, ticket transfer in inbox, and media visualization support ([e7061ab](https://github.com/3CorpDev/3corp-chatbot-admin/commit/e7061ab8eb7b9bfcb22965b2f9631b8923c7a350))

### [2.0.15](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.14...v2.0.15) (2026-04-01)


### Bug Fixes

* update operator message identification to use transcript status instead of individual message status ([3bb6f19](https://github.com/3CorpDev/3corp-chatbot-admin/commit/3bb6f19d487bb7cceb6d9d938b74753f1ea408fb))

### [2.0.14](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.13...v2.0.14) (2026-04-01)


### Features

* add support for displaying operator messages in TraceabilityView ([eef31f4](https://github.com/3CorpDev/3corp-chatbot-admin/commit/eef31f4584f082f30d5032a850f209ee1a7256f3))

### [2.0.13](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.12...v2.0.13) (2026-04-01)


### Bug Fixes

* update report API endpoints by removing admin prefix ([69a87c8](https://github.com/3CorpDev/3corp-chatbot-admin/commit/69a87c8de557e49c6d867350186cd185657d02b7))

### [2.0.12](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.11...v2.0.12) (2026-04-01)

### [2.0.11](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.10...v2.0.11) (2026-04-01)


### Bug Fixes

* update flows query endpoint to include admin prefix ([c0e4b78](https://github.com/3CorpDev/3corp-chatbot-admin/commit/c0e4b7802c0656c5d61ab4496b14b7d4b4ea08e5))

### [2.0.10](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.9...v2.0.10) (2026-04-01)


### Features

* implement ticket filtering, notification system, and redesigned sidebar navigation in inbox screen ([8d3e061](https://github.com/3CorpDev/3corp-chatbot-admin/commit/8d3e0618ea680d46eeaaac81f9916320650c8950))

### [2.0.9](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.8...v2.0.9) (2026-04-01)

### [2.0.8](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.7...v2.0.8) (2026-04-01)


### Features

* add formatDate helper and use it in bot list, and update chat widget URL to use environment variable ([e3956e3](https://github.com/3CorpDev/3corp-chatbot-admin/commit/e3956e389252a712b17711edfcbfc71d59ad1597))

### [2.0.7](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.6...v2.0.7) (2026-04-01)

### [2.0.6](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.5...v2.0.6) (2026-04-01)


### Bug Fixes

* tailwind v4 production build ([202a1fd](https://github.com/3CorpDev/3corp-chatbot-admin/commit/202a1fd6ed8e55c56bd2e819f660ad92909a050a))

### [2.0.5](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.4...v2.0.5) (2026-04-01)


### Features

* add static healthz endpoint ([7812a2c](https://github.com/3CorpDev/3corp-chatbot-admin/commit/7812a2c5f6e14f6e8b9adbf2a674515d16a7999d))

### [2.0.4](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.3...v2.0.4) (2026-04-01)

### [2.0.3](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.2...v2.0.3) (2026-04-01)

### [2.0.2](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.1...v2.0.2) (2026-04-01)

### [2.0.1](https://github.com/3CorpDev/3corp-chatbot-admin/compare/v2.0.0...v2.0.1) (2026-04-01)

## 2.0.0 (2026-04-01)


### Features

* add business event reporting and flow editor support ([0f4aa8b](https://github.com/3CorpDev/3corp-chatbot-admin/commit/0f4aa8b527c751da913c854b5e1d7bc548ce9569))
* add Dockerfile and .dockerignore for frontend ([bef4b20](https://github.com/3CorpDev/3corp-chatbot-admin/commit/bef4b20aa26c648b9501023b5734ad7b58ee4625))
* add Infobip and Gupshup channel providers ([5619591](https://github.com/3CorpDev/3corp-chatbot-admin/commit/56195916e4f958b76db6d2e9ba8c68bfd0ea01c2))
* add settings screen, dark mode support and i18n translation ([c950d55](https://github.com/3CorpDev/3corp-chatbot-admin/commit/c950d55ab9f8882c044e5d0b25f1b758bf0064a8))
* **admin:** portuguese translation, variables modal, scrolling menu ([3ea739b](https://github.com/3CorpDev/3corp-chatbot-admin/commit/3ea739bb18ea57efdbcac76e50f40b2c03ff583d))
* close ticket UI button and event handling ([01e2bf7](https://github.com/3CorpDev/3corp-chatbot-admin/commit/01e2bf7b1e285c80a7bb7d764ed496e6f1f64130))
* dashboard gerencial, refinamento de RBAC e CRUD de usuários ([eb97b3a](https://github.com/3CorpDev/3corp-chatbot-admin/commit/eb97b3a0481f5995dd4426eb36131205fbd6ae44))
* dashboard improvements and menu routing fixes ([202880d](https://github.com/3CorpDev/3corp-chatbot-admin/commit/202880db0a8af8de11d19612b99f73b1396dc1fb))
* **flow-editor:** add dynamic validation node UI (regex config, result variable, messages) ([ad69df6](https://github.com/3CorpDev/3corp-chatbot-admin/commit/ad69df68e1e1d5f52a316385c9f24c9054b51afd))
* flux sus init ([01983fc](https://github.com/3CorpDev/3corp-chatbot-admin/commit/01983fccb893dade9c75508780da5716f341d392))
* Implement dashboard metrics and sidebar polishing ([bd798d2](https://github.com/3CorpDev/3corp-chatbot-admin/commit/bd798d2341977d882a454d244ca805a1f4e2ee5c))
* implement flow editor drafts, publish workflow and heatmap visualization ([91f16f9](https://github.com/3CorpDev/3corp-chatbot-admin/commit/91f16f9057046b67ddd0fc8b9150cdd698b9aa29))
* inbox screen with live chat operator interface ([e1b51fd](https://github.com/3CorpDev/3corp-chatbot-admin/commit/e1b51fd25d8d66db56f51f403863aa7b8079cccf))
* **reports-ui:** add Reports screen (unanswered sessions, campaign summary, flow funnel) ([194b665](https://github.com/3CorpDev/3corp-chatbot-admin/commit/194b6655e3730dd529a6753b8059e9bb8ebb04df))
* setup react flow editor with dagre, properties panel, and chat iframe integration ([e90acf0](https://github.com/3CorpDev/3corp-chatbot-admin/commit/e90acf0a4b56a695cbd3157cc1dfa68012baa25c))


### Bug Fixes

* build dockerfile ([a09ccad](https://github.com/3CorpDev/3corp-chatbot-admin/commit/a09ccad54566160834a109980b0a25f04183b9cb))
* build dockerfile ([4db32e0](https://github.com/3CorpDev/3corp-chatbot-admin/commit/4db32e06534c094962cfa091bbc54528db4f4af6))
* build dockerfile ([2ec9211](https://github.com/3CorpDev/3corp-chatbot-admin/commit/2ec92110fb52c473066ab323e93ba06abd663b95))
