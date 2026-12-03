# Portfolio 3.2 — interaction refinement

Baseline: production commit `c994ee9`, reproduced December 3, 2026.

## Observed failures

The production general PDF URL displayed an empty dark browser surface in the in-app browser. It did not display résumé content. The eight Atlas selections produced heights between 456.328 and 474.016 CSS pixels in the observed desktop viewport; Research and Biology moved the selected-work section by 5.594 pixels. HTTP success was not treated as proof of PDF usability.

## Implementation

- A same-origin PDF.js viewer renders the original seven PDFs and provides a text transcript, independent download links, native-PDF option, explicit failure message and no-JavaScript links. Original PDF files and URLs remain unchanged. PDF.js 6.5.438 compatibility builds are vendored from the official `pdfjs-dist` npm package under its included Apache license. Only the viewer loads the library/worker; the homepage has no new library requests.
- Atlas descriptions occupy the same intrinsic CSS grid cell. Invisible inert panels still determine the cell size, including at narrow widths and enlarged text. No guessed fixed height, clipped content, resize observer or runtime measuring loop. Only the selected panel is focusable/readable to assistive technology.
- The existing topographic artwork is preserved as inline SVG. Its contours draw once, selections highlight the matching connection, descriptions crossfade and nodes respond to focus/press. Content remains visible throughout entrance motion. Reduced motion disables animation, transition and smooth scrolling.
- Wide layouts expand to a 1,680-pixel frame with bounded introduction measure. Project imagery, navigation, links and controls receive short transform/color transitions. Directory rows remain compact. No new accomplishment claims, screenshots, metrics or fabricated interfaces.
- The Lab audit also reproduced description and workflow-message shifts. Both now reserve their longest intrinsic content, with the original demonstrations and results preserved.

## Verification and evidence

`python write_index.py --check`, `python tools/build_public.py`, `node --test tests/portfolio.test.mjs`.

The existing browser regression suite remains in CI. The additional Chrome/Firefox suite records the immutable baseline and candidate, saves screenshots and actual browser videos, measures every Atlas state through hover/focus/click at 11 widths (320–3,440px), checks touch/keyboard/text enlargement/reduced motion, verifies visible painted PDF glyphs and exact downloaded bytes for all seven files, tests renderer failure/no-JS fallbacks, and navigates all cases in both themes. CI attaches results and Lighthouse baseline/candidate measurements as `portfolio-3-2-browser-evidence`.

Use `python tools/serve_preview.py` for local Windows preview; it sets the JavaScript MIME type for `.mjs`, which the Windows Python default registry may otherwise serve as plain text. Netlify explicitly serves JavaScript modules and inline PDFs with the appropriate types.

Production release commit, measured results, deployed verification and evidence links are recorded after the release checks finish. Do not infer success from this checklist.

## Risks and rollback

Browser PDF support varies; the independent download and native-PDF controls remain available if the renderer fails. PDF rendering is isolated to its route. No recurring service or fee is introduced. Roll back by reverting the Portfolio 3.2 merge commit to the `c994ee9` baseline; preserve intervening unrelated work if the integration branch advances.

Motion references: [Emil Kowalski](https://animations.dev/), [Rauno Freiberg](https://rauno.me/craft), [Linear](https://linear.app/), [Apple Motion](https://developer.apple.com/design/human-interface-guidelines/motion). Principles are applied to the existing identity, not copied layouts.
