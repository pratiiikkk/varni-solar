# Varni Quotation Studio

Vite, React, TypeScript and Tailwind CSS quotation editor.

Run npm install, then npm run dev. Build with npm run build. Run npm test with Node 24 or newer.

## Modules

- src/main.tsx only mounts the app and imports global styles.
- src/app owns the workspace shell, navigation and reset dialog.
- src/editor owns the five editing screens. Quotation edits go through named actions.
- src/quotation owns defaults, restoration, immutable editing and deletion undo.
- src/branding owns branding storage, restoration and image uploads.
- src/document owns shared page planning and the PDF.js viewer.
- src/pdf owns native PDF composition, assets and export. Vendored pdfcn modules and their MIT license are in src/pdf/pdfcn.

## Saved data

Quotation edits and branding save automatically in this browser. They survive reloads but do not sync across devices. The existing varni-draft-v2 and varni-brand keys remain unchanged. New quotation resets the draft with confirmation and preserves branding.

The quotation module updates a plan and its comparison column in the same transition. Undo restores the latest plan or comparison-field deletion. A subsequent plan or comparison edit clears undo so it cannot overwrite newer work. Reset clears undo. Temporary selection and undo are not stored.

## PDF generation

The quotation uses the earlier preview design with an edge-to-edge banner, panel-count badge, amber accents, bilingual terms headings and a navy footer. The shared native PDF layout is in src/pdf/layout. Latin text uses embedded Arial-compatible Liberation Sans fonts.

PDFs use pdfcn's Forme text and theme modules with the Forme WASM renderer. Text, rules and tables are native PDF content. English and Gujarati fonts are embedded, preserving selectable text and Indic shaping. Only the logo and banner are raster images. Images are normalized separately for reliable JPEG, PNG and WebP uploads.

Export reads an immutable quotation snapshot. It does not capture the preview, depend on DOM selectors, or change mobile tabs. Rendering is lazy-loaded for the first preview, including the approximately 7.7 MB uncompressed WASM asset. Font and engine initialization are reused for later exports. Image and renderer errors are reported and exports can be retried.

The shared document plan groups three plans and thirteen comparison rows per page, with additional terms on continuation pages. Forme can flow longer content onto additional pages. The preview renders the generated PDF bytes through PDF.js. Download reuses those exact bytes. There is no separate HTML quotation template. Draft changes are debounced, stale render results are discarded, PDF rendering is serialized, and a failed generation can be retried. A download started while editing is rejected if the quotation changes before it finishes. The preview reports the PDF’s actual page count, including native overflow pages. PDF.js receives a copy of the bytes so worker transfers cannot detach the export buffer.

Prices are manually entered final amounts. No tax fields or calculations are included. Defaults use the supplied Varni specifications. Premium free service 0 displays as No free service. Missing equipment displays as Not included. The previously configured example prices remain editable.

## Verification

State tests cover column alignment, duplication, deletion, reset, undo, draft compatibility and immutable updates. Document-plan tests cover plan, row and term continuation. PDF-job tests cover shared bytes, immutable revisions, caching and retry. Browser checks cover saved edits, editing screens and mobile export. PDF checks include selectable English and Gujarati text, embedded fonts, page count and rendered page inspection.

## pdfcn provenance

Forme registry modules were copied from https://github.com/shadcn-labs/pdfcn under the MIT license. Local import paths were adapted. Upstream module behavior is retained. See src/pdf/pdfcn/README.md and LICENSE.

## Bills

The document selector switches between Quotation and Bill. Each has an independent saved draft. Bills use varni-bill-v1. The selected mode is saved under varni-document-mode. Resetting a bill leaves the quotation and shared branding untouched.

Bill mode includes editable bill number and date, customer details, panel count, item descriptions, quantities, rates, discount, amount paid, payment method, reference and bilingual notes. The quotation-copy action copies customer details and adds one chosen plan as a charge. It replaces the initial empty zero-price service row, otherwise appends an item. It does not change the quotation.

Bill calculations round each line to paise. Quantities support up to three decimal places, money supports two, discounts cannot exceed subtotal and overpayments display as credit. Bills have no GST fields or tax calculation. Generated references are editable local references, not a centrally managed numbering register.

Bill state, calculations and persistence are in src/bill. The native bill PDF uses the shared branding and page chrome. Items continue in groups of seven, with totals and payment details on the final page. Preview and download share the same bill bytes. Bill PDFs use Varni-Bill-<bill-number>.pdf filenames.

## Quotation presets

Open Quotation presets in Customer details or Plans & prices. The compact picker opens a searchable card library. A separate save form creates a preset. Each card has a Use preset action and a management button for rename, replace with current quote, and delete. In-app confirmations protect loading, replacing and deleting. The dialog supports Escape, native focus containment and focus restoration. Duplicate names are rejected ignoring case and outer whitespace.

A preset holds panel count, plans, prices, descriptions, free-service durations, equipment comparisons and terms. Customer details, quotation date, bills and branding are excluded. Loading preserves the current customer and date, resets plan selection and clears deletion undo. It does not modify the saved preset when the loaded quotation is subsequently edited.

Presets use varni-quotation-presets-v1 in browser storage. They survive refreshes and new quotations, remain local to this browser, and disappear if its storage is cleared. Storage failures are reported rather than claiming a successful save. Existing draft and bill keys remain unchanged.

## Workspace scrolling

The root fills the dynamic viewport. Header and mobile mode controls do not shrink, while the workspace takes the remaining height. Editor and PDF preview scroll independently with contained overscroll. The mobile section strip scrolls horizontally. Preset dialogs retain fixed headings and actions with a single scrolling card list. PDF updates retain the prior preview until replacement bytes are ready and reserve page height during viewer loading so editing does not reset scroll position. The preview shows Updating while the prior revision remains visible.
