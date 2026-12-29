# Folio Listbox Press

![Original selected and retained swatch specimen](site/art/cover.svg)

A fictional editorial print archive and real native multiple-select study. See the [site](https://brajesh31-dev.github.io/folio-listbox-press/) after verified hosted deployment. Compare what a native listbox reports as selected with what an actual local FormData includes when an option or its optgroup is disabled.

## Contents

- [The eight specimens](#the-eight-specimens)
- [Actual native listbox](#actual-native-listbox)
- [Selected versus eligible](#selected-versus-eligible)
- [Transactions](#transactions)
- [Run and verify](#run-and-verify)
- [Accessibility privacy and provenance](#accessibility-privacy-and-provenance)

## The eight specimens

Four canonical pages present an original editorial cover, original three-family archive, interactive listbox bench and method notes. The custom404 is separate from the sitemap. Five original local SVG art files supply warm paper, navy ink, muted ochre and specimen colors. All keys are made-up print-study labels, not real inventory, manufacturing data or people.

| Family | Options |
|---|---|
| Paper | P01 Ochre, P02 Ivory, P03 Frost |
| Cloth | C01 Moss, C02 Indigo, C03 Rust |
| Glaze | G01 Amber, G02 Slate |

P03 Frost is permanently disabled in this fictional study. P01 can be independently disabled/enabled using a button. The entire Cloth optgroup can be independently disabled/enabled. The two Glaze options remain eligible. Initial selected flags are P01, P03 and C01. Local FormData initially includes P01 and C01 only; Frost is selected but disabled.

## Actual native listbox

The bench uses a real HTML select multiple size10, with three native labelled optgroups and eight native option values. The select is named specimen in a local form. This is not a checkbox list or fake listbox. Native keyboard navigation/multiple selection stays intact; browser and platform modifier behavior may differ. Explicit Add all enabled, Clear enabled and Clear all buttons provide additional accessible selection operations without requiring modifiers. No custom keyboard interception or platform popup is implemented.

The disabled demonstration uses actual native option.disabled and optgroup.disabled properties. The Cloth group's child C01 can have selected=true and option.disabled=false while its inherited disabled state is true through the group. Disabling a selected option/group does not necessarily clear selectedness; this exercise explicitly retains existing selected flags when toggling disabled settings.

## Selected versus eligible

The displayed selectedOptions receipt is read from the actual DOM property in document order. The included entries receipt is read from an actual new FormData(form).getAll("specimen"). No FormData is transmitted. The model independently excludes the permanently disabled P03, P01 when toggled off, and C01/C02/C03 when Cloth group is disabled. Retained disabled IDs are selected but excluded from FormData.

The native input/change events update draft snapshot. Add all enabled turns on enabled flags while preserving existing disabled selections. Clear enabled clears enabled flags but retains disabled flags; Clear all explicitly clears every flag including disabled. Toggling disabled settings preserves flags. Apply verifies actual FormData agrees exactly with model expected eligible IDs, then stores changed full snapshot (all selected flags and both disable switches). Mismatch leaves applied unchanged.

For example, initial selected P01 P03 C01 and eligible P01 C01. Toggle P01 off and disable Cloth: native selectedOptions still P01 P03 C01, but FormData is empty. Add all enabled adds P02 G01 G02; disabled selected entries remain. Clear enabled removes only P02/G01/G02, retaining the original three now-disabled IDs. Applying stores all three selected but no eligible IDs. Enabling Cloth returns C01 to FormData without selecting it again. This demonstrates selectedness versus eligibility, not real inventory constraints.

The applied and draft SVG figures independently render eight swatches in stable catalogue order. Actual eligible selected swatches have solid stroke width5. Selected disabled swatches have dashed stroke width3 and pattern 5 3. Unselected swatches stroke width1. Coordinates x=8+74(i mod4), y=10+78 floor(i/4), 62×66 per swatch. Exact textual selected and eligible receipts accompany the visual. The SVG is an abstract educational illustration, not physical guidance.

## Transactions

```mermaid
flowchart TD
  Initial[Applied and draft initial snapshot]
  Initial --> Native[Native selection or scope buttons]
  Native --> Draft[Read selectedOptions and local FormData]
  Draft --> Check[Apply checks native eligible receipt]
  Check -->|Mismatch| Draft
  Check -->|Same| Draft
  Check -->|Changed| History[Store previous applied snapshot]
  History --> Applied[Render applied snapshot]
  Applied --> Native
  Applied --> Undo[Restore previous selected and disabled flags]
  Applied --> Reset[Initial full snapshot clear history]
```

Undo restores previous applied state and draft, including disabled settings. Reset restores initial selected flags and both toggles enabled. No-op Apply records no history. A draft may legitimately have zero eligible options. There is no actual form submission, persistent state or transaction endpoint.

## Run and verify

Use current Node for source tests:

```sh
npm test
```

The website has no runtime dependencies; serve site/ through local HTTP for module loading and navigate from the home page.

Model tests enumerate all 256 selected masks ×4 disabled-switch combinations =1,024 complete states. A separate explicit list/set oracle checks selected, eligible, retained and five transition types. The second test compares all 1,024 applied states against all 1,024 draft states, with independently calculated eligible receipt, for exactly 1,048,576 transaction cases, of which 1,047,552 are changed. Additional invalid domain, receipt mismatch and sparse-array tests verify rejection rather than accepting invalid snapshots.

The pinned Pages verification workflow runs Node then a native Chromium browser fixture using pinned Playwright, through actual home navigation. Eight journeys at width1280/768/390/320 crossed with both reduced-motion preferences test native multiple, optgroups, selected flags, actual FormData exclusion (including inherited disabled group), keyboard selection, touch button operations, retained disability, add/clear scopes, actual dashed and solid SVG strokes, draft isolation, mismatch boundaries through model, history/no-op/Undo/Reset, no page overflow, all routes/custom404, local GET-only and page errors. Actual hosted results must be recorded after execution. CodeQL scans JS/TS and Actions with full JS extraction enabled.

## Accessibility privacy and provenance

Native select and optgroup labels remain intact. Plain-text selected, FormData and retained receipts communicate distinctions beyond SVG color. Buttons explicitly name selection scope and enable/disable action. No scripted keyboard takeover. Visible focus, responsive tracks and native multi-selection remain usable; browser and assistive technology experiences vary. No real names, orders, records, files, private values, account, storage, analytics, uploads or external submission. The local FormData instance is created only for inspection. Static hosting may retain ordinary access logs. This is a usability/semantics prototype, not a security boundary.

Primary references: [WHATWG HTML select element](https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element), [WHATWG constructing form entry list](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-entry-list), [W3C WAI grouping controls](https://www.w3.org/WAI/tutorials/forms/grouping/). [Framer Halden official listing](https://www.framer.com/marketplace/templates/halden/) broad editorial hierarchy only. All source, text and artwork original. No copied template assets, examples, layout or affiliation.

[Model](docs/MODEL.md) · [Design](docs/DESIGN.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md)

## Verified deployment checkpoint — 29 December 2026

Exact source [99a464404](https://github.com/brajesh31-dev/folio-listbox-press/commit/99a46440457966bcef57345c3dc9c19ce268a7f6) passed all three Node tests and the native Chromium fixture's eight viewport/motion journeys, then deployed through [Pages](https://github.com/brajesh31-dev/folio-listbox-press/actions/runs/52612230610). [CodeQL](https://github.com/brajesh31-dev/folio-listbox-press/actions/runs/52612230611) passed JavaScript/TypeScript and Actions, with logs confirming four of four JavaScript files and two of two Actions workflows scanned. Vulnerability, malware, code and secret scanning lists showed zero open alerts at this checkpoint. This does not constitute a security guarantee.

The published model independently passed 32,768 assertions over 1,024 states and 5,120 operations, using a separate ordered list/Set oracle. On the live bench disabling P01 and the Cloth optgroup retained P01/P03/C01 selected while the native receipt became empty; original applied P01/C01 remained. P03's actual draft SVG rectangle had x156, y10, width3 stroke and dash 5 3. Add enabled returned P02/G01/G02; Clear enabled returned no successful entries while retaining selection. Apply recorded history1; enabling Cloth and applying produced C01 and stroke5/history2; Undo restored the empty receipt/history1, Reset returned P01/C01 and retained P03/history0. Native Home then Shift+ArrowDown selected P01/P02. Selecting P02/G02 and applying twice produced one history entry (no-op on the second). All values are fabricated specimen codes, not real submissions.
