# Changelog

## 1.1.0 - 2026-12-10 - Activation, video thumbnails and listed targeting facets
- `linkedin_update_entity` can activate: `status` ACTIVE on a campaign group or campaign, `intendedStatus` ACTIVE on an ad. The preview reports `activates: true` and `mayChangeSpend: true`. Creation stays DRAFT, and activation happens only through this explicit, confirmed change. The previous `activationOffered` preview field is replaced by `activates`.
- A status change LinkedIn refuses with an HTTP 4xx other than 408 or 429 reports `outcome: "rejected"`, `applied: false` and `retrySafe: true`. On an ad still in review, the error says so and points a DRAFT ad to `linkedin_delete_draft_ad`. Asking for the status an entity already has sends nothing.
- `linkedin_create_media_ad` takes `headline`, shown under the image or video, and `callToAction` (LEARN_MORE by default).
- Add `linkedin_upload_thumbnail`. `linkedin_initialize_upload` takes `uploadThumbnail` for videos, and `linkedin_finalize_upload` requires the `thumbnailReceipt` when a thumbnail was reserved, since LinkedIn cannot serve a video whose reserved thumbnail is missing.
- `linkedin_find_targeting` lists fixed facets (job functions, company sizes, interface languages, seniorities, age ranges, years of experience and others) with the adTargetingFacet finder and filters them by the optional query. Facets can be named without their URN prefix, and `language` and `country` set the locale of the returned names.
- Campaign targeting accepts range URNs such as `urn:li:staffCountRange:(11,50)` and facet names as keys, stored as facet URNs.
- `linkedin_delete_draft_ad` explains that LinkedIn deletes DRAFT ads only and points other ads to archiving.
- Update the lockfile to `hono` 4.13.24, `@hono/node-server` 2.1.11 and `cross-spawn` 7.1.2, which fix the advisories GHSA-ghv9-86vm-4v8m, GHSA-jpvv-r467-5p4w and GHSA-4m76-xfj5-7975 among others. `npm audit --omit=dev` reports no vulnerability again.

## 1.0.2 - 2026-11-08 - Maintainer metadata update
- List the getmcpads team as maintainer in `package.json`, the README and `SOURCE_SYNC.md`.
- No change to tools, parameters, descriptions or runtime behaviour.

## 1.0.1 - 2026-10-26 - Zod 4 security update
- Update `zod` to 4.6.7. Every Zod release before 4.6.6 is covered by the high-severity advisory GHSA-mrhx-c7xc-m3w5: validating an oversized constrained collection can exhaust memory, and no Zod 3 release carries the fix. `npm audit --omit=dev` reports no vulnerability again.
- Keep the Zod 3 validation behaviour. A parameter default is still validated and completed before use, so an omitted object must still supply its required fields.
- Tool names, parameters and descriptions published over MCP are unchanged. `server-card.json` is regenerated with Zod 4's JSON Schema output, which spells some constraints differently.

## 1.0.0 - 2026-10-23 - First standalone release
- First standalone release, ported from the native LinkedIn Ads tools of the getmcpads gateway at revision `3e1c2c8`.
- 18 read tools: account discovery and health check, account details, campaign groups, campaigns, creatives, single entities, setup requirements, analytics and statistics reports, professional demographics, revenue attribution, offline query validation, delivery status, targeting lookup, the media library and the media used by ads.
- 15 write tools, exposed only with `LINKEDIN_ADS_ENABLE_WRITES=true`: DRAFT campaign groups, campaigns, text ads and sponsored image or video ads, entity edits, four rename tools, ad duplication, draft deletion, signed multipart uploads and media library updates. Every write previews unless `confirm` is true, and none activates delivery.
- 6 resources: manifest, metric catalog, pivots, reporting rules, targeting and recipes.
- Require `LINKEDIN_ADS_ACCOUNT_IDS` and refuse every other account before any request. Verify child filters and parent entities against the account.
- Contact only the LinkedIn API, token and upload endpoints, declared in `src/core/http.ts`, never follow a redirect, bound every response and redact tokens from results and errors. Renew the access token in memory when refresh credentials are set.
- Require Node.js 22.23.4, 24.22.1, 26.12.1 or newer, and warn on stderr at startup on an older release. CI covers Node 22, 24 and 26.
- Publish from a version tag with `release.yml`: npm with provenance, the GitHub release, then the MCP Registry.
