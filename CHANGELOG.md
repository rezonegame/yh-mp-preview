# Changelog

## 3.26.0

- Capture editor text for copy and export; offer a choice for divergent paused drafts.
- Follow editor scrolling, locate unique source blocks and cycle through validation issues.
- Inspect the prepared article in light, simulated dark and plain text modes. Choose per-table presentation.
- Preview semantic page boundaries and retry partial downloads. Retain fixed segmentation and warn about very low long-image resolution.

## 3.22.2

- Update DOMPurify to 3.5.2 to address dependency advisories.

- Apply allowlisted article styles for WeChat export and use the existing help button CSS.
- Upgrade the official ESLint rules, check manifest and package metadata, require exact stable tags and check public directory synchronization after release.
- Automated regression coverage only. No settings migration or new runtime dependencies.

## 3.22.1

Stable release of the locally tested 3.22.1-beta.1 code. Automated tests only; no BRAT, live Obsidian or WeChat acceptance run for this patch.

- Keep rich content, status and nested structure in Markdown tasks. Convert task checkboxes to static marks without permitting general form controls.
- Resolve article and gallery attachments relative to the source note. Preserve existing embedded images, and avoid inserting block figures inside text paragraphs.
- Cancel queued and in-flight refreshes when pausing or editing. Discard obsolete copy requests before writing to the clipboard.
- No change to theme IDs, settings schema, export dimensions or note enhancement. Live preview still has a debounce. Waiting for newly typed Markdown on every output belongs to the next stage.

## 3.22.0

- Promote user-accepted 3.22.0-beta.1 to stable without changing runtime source, JavaScript, CSS or dependencies. Add three theme-scoped palettes and theme/compact/airy reading density in the existing collapsed gallery controls.
- Preserve confirmation-only saving, cancellation, per-revision preferences, snapshots, legacy/custom themes, all 19 IDs, source Markdown, note enhancement and copy/export contracts. Do not add theme cards, AI or automatic publishing.
- User accepted the candidate and authorized publication. Re-run all 154 automated gates and compare stable JS/CSS byte-for-byte with the accepted candidate. Retain candidate native matrix, performance failures and platform/provenance limitations; publication, official synchronization and native installation are recorded separately.
- Keep 3.21.0 available for rollback. P4 is not included in this promotion.

## 3.22.0-beta.1

- Add P3 theme-scoped tuning inside a collapsed gallery disclosure: exactly three named role palettes per featured reading revision, plus theme/compact/airy density. Keep 14 name-only featured cards, five historical themes and the workbench toolbar.
- Resolve colour roles and explicit vertical spacing in the shared appearance path, not CSS replacement. Keep paper, body colour, font size, horizontal indentation, image ratios, semantic status colours and source Markdown. Coalesce same-turn tuning gestures so stale drafts do not paint.
- Save preferences only on confirmation, scoped by theme ID and revision. Restore them when returning to a theme; reset affects only the current draft. Snapshots retain complete appearance and fingerprints; legacy/custom revisions and opaque future settings keep their compatibility paths.
- Test 378 native mobile-width combinations, 126 complete production export snapshots, original stable legacy output equality, actual isolated save/reopen/reset/snapshot restoration, responsive controls and representative HTML/long/segmented exports. BRAT and actual WeChat acceptance remain pending; no stable/official promotion in this release.

## 3.21.0

- Promote the user-accepted 3.21.0-beta.3 P2 reading upgrade to stable. All 14 featured reading revisions, mobile quote-output adaptation, and export paths retain the accepted runtime; no new runtime feature is added during promotion.
- Keep all 19 IDs and frozen legacy definitions, saved revision preferences, snapshots, custom themes, note enhancement and source Markdown. Older articles do not automatically switch to new reading revisions.
- User confirmed all requested themes and long-form/tutorial/report copy, backend-save and phone-preview tests. This is user-reported acceptance, not an agent-run WeChat backend inspection. Retain host/platform and provenance limitations.
- P3 palette/density and P4 work are not included. GitHub publication, official scan/public listing and actual stable installation are verified separately.

## 3.21.0-beta.3

- Follow up the user's failed beta.2 WeChat mobile check: adapt upgraded quotes to ordinary styled sections only in canonical copy/export output, avoiding native blockquote import decoration. Keep the local semantic DOM and ArticleModel, nested content, emphasis and citation attributes; legacy/custom output without the reading marker is unchanged.
- Retain explicit quote edges and bounded widths from beta.2. Copy, HTML and image snapshots share the same adapter; source Markdown, themes and revision IDs do not change.
- Add an automated source/model/output/legacy/idempotency regression (151 total). Pass 348 native quote checks at 320/375/414px against synthetic native-tag styling and pseudo decoration, plus 508 output checks with 84 theme/recipe snapshots and representative HTML/long/segmented generation. Not an actual WeChat parser or phone acceptance.
- This candidate still needs fresh-copy mobile acceptance. The heavier phone typography shown in the user's screenshot is not diagnosed or fixed here. Stable/official remain 3.20.0; P3/P4 and official promotion are not included.

## 3.21.0-beta.2

- Harden all 14 upgraded themes' quote styles for pasting into another editor: declare all four border edges with concrete values instead of implicit `initial` resets, and keep quote width automatic and bounded within article padding. Open deep-reading quotes still have only top/bottom rules; side, note and box designs retain their intended shapes.
- Keep semantic blockquote nesting, emphasis, source Markdown, legacy themes and snapshots. The reading revision identity is unchanged because this is a compatibility fix, not a new theme design.
- Add 2 automated regressions (150 total) and 236 native-host checks covering 14 themes at 320/375/414px with normal and simulated foreign quote defaults. These simulations are not a WeChat backend acceptance test: the reported phone-preview defect still requires rechecking after this candidate.
- Stable and official channels remain 3.20.0. The earlier numeric preview scan covers beta.1 source, not this changed candidate; no stable publication or P3 palette/density changes are included.

## 3.21.0-beta.1

- Add the reading-2026.1 revision for all 14 featured themes. Each scene pair differs in chapter hierarchy, quotations, list rhythm and image/component framing, rather than colour alone. Keep all 19 IDs and frozen legacy-3.19.1 definitions.
- Existing configurations and old snapshots keep their saved revision; fresh installs use new featured revisions. Clicking a featured card explicitly trials the upgrade, with a small reversible old/new layout control and revision/active-enhancement hint. No duplicate theme cards.
- Define all six heading levels, retain user typography, separate visual rhythm from wrapping/image safety, and compose theme paper and padding with explicit user backgrounds. Preserve semantic warning/success colours with readable text. Warn about low-contrast or unprovable custom backgrounds.
- Keep real-article enhancements; disable them only for the comparison example. Share one presentation/output path and preserve cancellation, saved comparisons, snapshots, custom-theme definitions, note enhancement and all export modes.
- This is the P2 BRAT acceptance candidate, not a stable/official upgrade. Main remains 3.20.0. WeChat backend paste and mobile checks are manual gates; P3 palette/density controls remain deferred. Historical and dependency license notices remain intact.

## 3.20.0

- Promote the user-accepted 3.20.0-beta.1 shared theme-gallery preview to stable. Runtime source, JavaScript, CSS, theme definitions and dependencies are unchanged from the accepted candidate; only version metadata and publication records change.
- Retain current-article/local-example and trial/saved comparison, responsive name-only theme selection, exact cancellation recovery, conflict handling, safe appearance transactions and compatible snapshots.
- Keep all 19 legacy theme outputs unchanged. The 14-theme structural refresh belongs to the next 3.21.0 stage; palette/density controls belong to 3.22.0.
- Preserve plugin ID, source Markdown, note themes, Marketing vault and historical license notices. User acceptance does not imply untested-platform coverage, a new native-host run or official-directory synchronization; those are tracked separately.

## 3.20.0-beta.1

- Add one shared, read-only theme-gallery preview with Current Article / Local Example and Trial / Saved comparison. Keep name-only cards, scene pairs and the small historical-theme entry; compact windows prioritize the article.
- Keep all 19 existing theme definitions and six recipe outputs unchanged. Freeze legacy 3.19.1 references, migrate appearance metadata without writing on load, and include revision/fingerprint plus detached custom definitions in new snapshots.
- Make theme trials pane-local, preserve manual preview edits and article order, restore exact saved content on cancellation, detect article/global appearance conflicts and merge only appearance fields when saving.
- Wait for the latest trial before persistence, retain failed drafts for retry, block accidental closing during writes, and truthfully handle an unresolved save after ten seconds without duplicating writes or claiming cancellation.
- This prerelease is the P0/P1 gate only. Main and the official stable track remain 3.19.1; the 14-theme structural refresh and palette/density controls are deferred until beta acceptance. No Marketing vault, Markdown, note themes, AI or publishing workflow changes.

## 3.19.1

- Promote the user-accepted preview-priority workbench to a stable release. Keep the tested JavaScript and CSS unchanged from the final 3.19.1-beta.1 candidate; only version metadata and publication records change.
- Adapt to actual pane width and height, provide bounded appearance settings and session-only Focus Preview, collapse/group complete validation details, and keep Copy plus a native Export menu in one footer row.
- Retain all three export modes, existing themes/recipes/settings, source Markdown, note enhancements and plugin ID. Stable 3.19.0 remains available for rollback.
- Record 131 passing automated tests, 92 native workbench checks and the prior 28 passing export/host checks with one explicit background-clipboard skip. User acceptance is separate from cross-platform coverage and official application-directory installation.

## 3.19.1-beta.1 (unpublished development candidate)

- Prioritize the article viewport using the actual pane width and height, not screen resolution. Collapse appearance settings in narrow/short panes; keep them accessible in a bounded overlay and add session-only Focus Preview.
- Keep Copy and one native Export menu in a single footer row. Preserve long-image, HTML and segmented-image export implementations and widths.
- Collapse nonblocking validation details by default, group repeated warnings without dropping locations, and surface new blocking errors. Bound expanded detail height to protect preview space.
- Preserve Markdown, saved preferences, themes, recipes, note enhancements and stable 3.19.0. This candidate is not yet published to GitHub/BRAT or the official directory.

## 3.19.0

- Rebuild the identified retained background editor/presets, font and confirmation dialogs, settings catalog merge/disclosures, preview lock state, theme application and seven stylesheet files around existing behavior contracts.
- Preserve theme/background/recipe IDs, visibility, unknown settings fields, snapshots and custom CSS. Name-only background edits no longer reconstruct opaque saved CSS. Confirmation waits for one commit, retains errors and permits retries.
- Isolate article code colors from the host theme while honoring explicit custom syntax styles; keep the established compact responsive workbench and native UI.
- Replace payment/public-account placeholders and the old manager with a local Personal Contact dialog using the exact maintainer-provided QR image. Preserve keyboard dismissal and focus restoration; no article injection or network loading.
- Remove the nanoid forwarding file and old QR assets. Re-run the unchanged source-comparison audit; preserve historical MIT attribution, AGPL and complete bundled-library/helper licenses. Zero exact matches are not an authorship or official-directory clearance claim.
- Resolve note-layout storage from the actual installed plugin directory or Vault.configDir, supporting custom configuration folders without migrating existing settings; reject missing paths instead of guessing .obsidian.
- Continue in the original repository with the same plugin ID and BRAT address. Preserve previous releases and rollback assets; the Marketing vault is not modified. The development-only 3.19.0-beta.1 was never publicly released. Official-directory source qualification is separate from release verification.

## 3.18.0

- Promote the maintainer-accepted 3.18.0-beta.2 to a stable release. Runtime code and styles are unchanged from beta.2; this is a version/metadata/documentation transition, not an additional feature iteration.
- Include the P2–P4 settings transactions, independent drafts, ordered canonical output, image/canvas lifecycle fixes, safe DOM handling, keyboard-friendly galleries and compact responsive workbench delivered in the betas.
- Retain plugin/theme/recipe IDs, existing configuration and snapshots, optional note enhancements, original Markdown, desktop-only support and Obsidian 1.7.2 minimum. Preserve AGPL and early MIT provenance; QR placeholders remain pending.
- Preserve v3.15.0 as a rollback release. Maintainer acceptance is recorded separately from automated/native-host evidence; stable publication does not imply official-directory approval or untested-platform certification.

## 3.18.0-beta.2

- Place the theme-gallery icon, background, font and font size in one compact responsive group: a single row in wider panes and natural wrapping in narrow panes, without stretching dropdowns across the full toolbar.
- Rename Advanced Typesetting to More Tools and split it into Article Actions and Local Layout Enhancements. Retain all nine actions; expose the explanation on demand and show an enabled effect on the collapsed entry.
- Rename enhancement choices by actual effect (none, steps, checklist, introduction, quotation/conclusion, subheadings) while preserving all six persisted recipe IDs, formatting behavior and existing snapshots. Add full selection labels on hover.
- Add runtime and isolated native-host layout tests. This prerelease retains the prior formatting algorithms, persisted IDs and desktop-only support; no Marketing vault files, settings or notes are changed.

## 3.18.0-beta.1

- Complete the authorized P2–P4 refactor candidate, retaining plugin IDs, existing theme IDs, visibility preferences, extension fields and layout snapshots. Independent source checkpoints precede this integrated beta; no intermediate stable release is implied.
- Isolate all editor drafts, serialize settings persistence and publish changes only after successful saves. Rebuild the theme form with lazy grouped native controls and retain advanced CSS fields.
- Keep gallery keyboard focus during theme trials, preserve cancel rollback, and expose neutral About/Help with QR placeholders and truthful source attribution.
- Match repeated dialogue/gallery blocks by source position and content, prevent stale renders from replacing newer articles, and keep each preview pane's trial and header/footer state independent.
- Use one ordered canonical article for clipboard, HTML and image exports, including custom header/footer and manual preview edits; recipe switching restores underlying styles without duplicate labels.
- Add bounded, cached image embedding with visible HTTP/type/size/timeout errors. Serialize canvas jobs, exclude unrelated host UI/images from cloning, and clean up on timeout/cancellation.
- Move secondary controls into existing Advanced Typesetting and group output buttons compactly; preserve scene-based name-only theme cards and the small history entry. Add native-select, dark-mode and keyboard-focus fixes.
- Real Windows Obsidian 1.13.7 tests generated a complete 1012×13196px long image, ten segments, HTML and system clipboard content. Automated regression and host evidence are recorded in the execution ledger; WeChat/BRAT acceptance and other platforms remain gates before stable release.

## 3.15.1-beta.1

- P0/P1 refactor preview: preserve the 3.15.0 rollback baseline, source provenance, saved theme IDs and snapshots.
- Sanitize custom HTML before preview insertion, escape dialogue text, validate gallery resource URLs, and retain approved inline article typography with DOMPurify.
- Warn when unsafe legacy theme/background resource CSS is filtered; keep original saved configuration unchanged.
- Replace direct static style assignments with the supported host API and settings headings with native Setting headings.
- Fix nanoid advisories; add frozen full-lint debt reporting rather than claiming the legacy project is fully lint-clean.
- Fix the clipboard's removed pangu API call found by runtime tests; format text nodes synchronously, keep code literal, and derive plain text from the same cleaned article.
- Require Obsidian 1.7.2+, accept bare release tags while retaining old v-prefixed releases, and include the DOMPurify license.
- Add real DOM tests for all 19 themes, custom settings/snapshot round trips, unsafe inputs and Callout text. Manual Obsidian/BRAT and WeChat export acceptance remains required before stable release.

## 3.15.0

- Stable release of the curated WeChat theme gallery, mobile reading preview, and responsive plugin interface from the 3.15.0 beta series.
- Confirmed long-form, tutorial, and report paste results in the WeChat editor during acceptance; no feature changes since beta.4.

## 3.15.0-beta.4

- Refined the preview workbench, settings accordions, theme galleries and editor dialogs with consistent spacing and calmer visual hierarchy.
- Made the toolbar respond to the plugin pane width; compact and extra-narrow panes keep every action accessible without horizontal page overflow.
- Let both theme galleries fit short lists while retaining scrolling for long lists; improved narrow-window button layout and reduced-motion behavior.
- Kept themes, recipes, settings, Markdown, copy and export behavior unchanged.

## 3.15.0-beta.3

- Restored the theme-gallery control to an icon-only button, fixing clipped text in narrow Obsidian panes.
- Moved the 375px/adaptive choice next to the preview, showing the current mode and explaining when a narrow pane already matches phone width.
- Moved article recipes into collapsed Advanced Typesetting while preserving every saved recipe and its current rendering behavior.

## 3.15.0-beta.2

- Completed the seven-scene gallery with two structurally distinct featured themes per scene, while keeping all five legacy themes behind a small history button.
- Gave the preview toolbar separate, labelled appearance and typography rows so theme, recipe and font selections do not truncate at typical pane widths.
- Preserved all prior theme IDs, visibility preferences and layout snapshots; added five new theme IDs without changing Markdown or note themes.

## 3.15.0-beta.1

- Curated nine distinct WeChat themes; five former presets remain accessible as legacy themes without changing saved IDs or snapshots.
- Added three theme-specific reading rhythms, theme-aware recipe and component accents, and a 375px phone preview that does not affect export width.
- Added a mobile warning for tables wider than three columns and retained the original Markdown and Obsidian note themes.

## 3.14.0

- Stable release of the dual-layout Obsidian and WeChat publishing upgrade.
- Includes the completed reading view, Live Preview, source mode, theme gallery,
  lifecycle synchronization, compatibility boundaries, and rollback safeguards.

## 3.14.0-rc.1

- Release candidate for the dual-layout upgrade.
- No new feature scope after `3.14.0-beta.1`; this candidate focuses on stability,
  compatibility, rollback, and three-day real-use observation.

## 3.14.0-beta.1

- Synchronized note-layout overrides when notes are renamed, moved, or deleted.
- Reduced unnecessary Live Preview refresh work on selection-only updates.
- Added host compatibility and conservative rollback documentation.

## 3.13.0-beta.1

- Added shared theme framework metadata for WeChat and note-reading surfaces.
- Added portable surface, scene, framework, and recommendation metadata to V3 theme manifests.
- Kept note overrides in `note-layout.json` and WeChat selection in plugin settings.

## 3.12.0-beta.1

- Added a separate note-reading theme gallery with three curated note themes.
- Added try-before-apply, current-note override, vault default, and native-layout actions.
- Kept the existing WeChat gallery as a separate scene and preserved its selection pipeline.

## 3.11.0-beta.1

- Added scoped reading-view styles for lists, tasks, quotes, callouts, code,
  tables, images, and embeds.
- Added an optional source-mode display enhancement for headings, lists, quotes,
  emphasis, links, and code markers without changing Markdown content.

## 3.10.0-beta.2

- Fixed Live Preview becoming a narrow column when note-layout enhancement is enabled.
- Kept editor width native while retaining note font, line-height, and theme enhancements.

## 3.10.0-beta.1

- Added the first working Obsidian note-layout enhancement for reading view
  and Live Preview, initially supporting default, deep-reading, and minimal.
- Kept the enhancement scoped to Obsidian note surfaces and separate from
  WeChat preview styles and export snapshots.

## 3.9.0-beta.1

- Added an isolated, disabled-by-default note-layout settings file with
  versioned validation, verified writes, backups, and restore commands.
- Added the note-layout lifecycle boundary without changing document styling;
  visual enhancement remains scheduled for the next feature version.

## 3.8.3-beta.1

- Added prerelease-safe version checks for `package-lock.json` and GitHub
  Releases.
- Hardened long-image and segmented-image export around image loading, cleanup,
  progress reporting, and oversized full-canvas failures.

## 3.8.2

- Fixed long-image and segmented-image export to render a complete article
  snapshot instead of only the visible part of the scrollable preview pane.
- Segmented export now renders each 1:1.33 image directly from that complete
  snapshot, avoiding viewport cropping and an oversized intermediate canvas.

## 3.8.1

- Fixed repeated scene filters in the theme gallery when a scene contains two
  alternative themes. Each scene is now rendered once with both cards inside.

## 3.8.0

- Added one deliberately distinct, WeChat-safe alternative to each of the
  seven article-use frameworks. The gallery now contains 14 themes, organised
  as two options per scene rather than a flat collection of colour variants.
- Added deep-reading, clear-guide, product-review, red-white-editorial,
  data-blueprint, eastern-notes, and olive-journal frameworks.

## 3.7.0

- Consolidated the shipped theme catalogue from 64 presets to seven distinct
  WeChat reading frameworks. All remaining themes now appear directly under
  their article-use scenes; there is no classic-theme or re-enable setting.
- Rebuilt every retained framework with a complete, conservative inline style
  set for long-form WeChat reading, including the previously incomplete forest
  case-study theme.
- Removed colour-only, decorative, and low-readability bundled presets. Custom
  user themes remain untouched; removed preset selections safely fall back to
  the default framework after upgrade.

## 3.6.5

- Kept the scene-first theme picker, but curated its default catalogue around
  seven distinct long-form reading frameworks instead of colour-only variations.
- Moved non-core bundled palettes to the optional classic-theme collection;
  existing active themes remain visible after upgrade and can be re-enabled in
  plugin settings.
- Added a shared WeChat reading baseline for every theme: stable text rhythm,
  left-aligned section hierarchy, readable tables, wrapping code, and
  responsive images.
- Simplified article recipes to avoid gradients, absolute positioning, and
  multi-colour structural signals that are unreliable in WeChat articles.

## 3.6.4

- Reduced theme cards to theme names only; after a selection, its recommended
  article use is shown in the footer beside the safe trial guidance.

## 3.6.3

- Simplified every theme card to its name and recommended article use, removing
  visual previews and duplicated metadata from the selection list.

## 3.6.2

- Explicitly stack the preview and information regions of every theme card,
  preventing Obsidian theme button styles from forcing a horizontal layout.

## 3.6.1

- Default the theme gallery to the current theme's article scene, while keeping
  all themes available as an explicit exploration filter.
- Increase card width and clarify the in-card preview hierarchy so theme names
  remain legible in compact Obsidian workspaces.

## 3.6.0

- Reworked the Theme Gallery into a scene-first card picker inspired by article-use recommendations.
- A card click now previews a theme only; cancel restores the previous theme and Apply persists the selected theme.
- Kept article recipes outside the gallery so visual themes and article structure remain separate choices.

## 3.5.0

- Added ThemeManifest V3 validation, safe JSON import, and portable export for custom themes.
- Imported manifests now bridge into the existing custom-template renderer, validation gate, and layout history instead of creating a parallel rendering path.
- Added V2-to-V3 migration and ThemeManifest authoring documentation.

## 3.0.1

- Removed 30 historical `xiaohu` import themes and conversion scripts from the
  distribution pending upstream provenance review.

## 3.0.0

- Migrated the project license to AGPL-3.0-or-later while preserving the original MIT notice.
- Added ArticleModel, local LayoutPlan, ThemeManifest, legacy theme adapter and theme registry.
- Added non-destructive v2 settings migration metadata and a v3 copy preparation pipeline.
- Added a WeChat HTML compatibility validator that reports unsafe legacy structures during copy.
- Added third-party license notices and theme provenance references for the v3 distribution.

## 2.0.11

- Added reproducible version synchronization and release metadata checks.
- Added a Node-based test suite and four Markdown regression fixtures.
- Added reproducible theme provenance and WeChat compatibility baseline audits.
- Added strict UTF-8 validation for tracked text files.
- Updated the release workflow to run verification before publishing and to include the MIT license and notice.
- Added a project notice to preserve the upstream attribution path ahead of the v3 AGPL migration.

## 2.0.10

- Renamed the plugin package and BRAT repository path to yh-mp-preview.
