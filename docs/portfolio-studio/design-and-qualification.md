# Portfolio 3.0 design and qualification

The Field Atlas leads with Brandon’s professional identity, a direct résumé link and a capability map that routes visitors to documented work. The original production homepage and the candidate were captured at the same viewport sizes. Open the images at full size to compare type, spacing and navigation.

| Viewport | Previous production | Field Atlas | Light theme |
|---|---|---|---|
| Desktop, 1440 × 900 | [Before](before-1440.webp) | [After](after-1440.webp) | [Light](light-1440.webp) |
| Mobile, 390 × 844 | [Before](before-390.webp) | [After](after-390.webp) | [Light](light-390.webp) |

## Three homepage directions

| Direction | Main interaction | Recruiter and engineering trade-off |
|---|---|---|
| [Field Atlas](after-1440.webp), selected | An original relief illustration connects eight capabilities to case studies and role pages. | Name, role, availability, résumé and contact are immediately visible. Exploring a point reveals evidence. Conventional links provide the same route without using the map. |
| [Workbench concept](concept-workbench.webp) | A workflow simulator leads the page. | Shows implementation skills immediately, but makes a recruiter interpret an unfamiliar process to understand the person. Its simulator became one of the lab experiments. |
| [Casebook concept](concept-casebook.webp) | An editorial index leads with three engagements. | Fastest scan of individual projects. It gives less direct evidence of interaction engineering. Its concise project descriptions informed the archive. |

## Research and audit

Each named reference and two additional sites returned a page in Chrome and was captured privately at desktop and mobile widths. These are observations of the captured versions. Reference assets were excluded from the portfolio.

| References | Observation and decision |
|---|---|
| [Brittany Chiang](https://brittanychiang.com/) and [Sara Soueidan](https://www.sarasoueidan.com/) | Both establish the person and their work early. Keep the same information order on mobile, offer a skip link and surface the résumé without opening a menu. |
| [Rauno Freiberg](https://rauno.me/), [Emil Kowalski](https://emilkowal.ski/) and [Paco Coursey](https://paco.me/) | Sparse surfaces give a small interaction room to be noticed. Use one primary exploratory control with focus feedback and restrained transitions. |
| [Josh Comeau](https://www.joshwcomeau.com/), [Jhey Tompkins](https://www.jhey.dev/) and [Bruno Simon](https://bruno-simon.com/) | An individual point of view can come through the interaction itself. Bruno’s canvas had no readable content in the early screenshot. Keep identity and project links in initial HTML and give visitors conventional navigation. |
| [Linear](https://linear.app/), [Vercel](https://vercel.com/) and [Raycast](https://www.raycast.com/) | One primary action and a strong visual focus survive the shift to a narrow screen. Use the split hero on desktop and stack actions before the map on mobile. |
| [Stripe](https://stripe.com/), [Apple](https://www.apple.com/) and [Awwwards](https://www.awwwards.com/) | Large visuals carry a concise introduction. Apple’s observed homepage featured a commemorative image. Use a genuine in-game capture and labeled diagrams for projects whose screens are private. |
| [lee.so](https://www.lee.so/) | The observed response used a sparse typographic identity with largely Chinese text. Authorship as the intended developer portfolio was unverified. It was excluded as a source of personal or career claims. |

The original production page introduced Brandon in two consecutive blocks and repeated long summaries across the homepage, archive and pathways. Its 30 project cards competed for attention. Case studies placed the same 16-section contents list before substantive evidence. The redesign gives six projects homepage space, places outcomes and contributions first, and retains the original case-section anchors inside an accessible reading layout. Hiring research informed the emphasis on concrete artifacts and individual contributions. [Nielsen Norman Group hiring research](https://www.nngroup.com/videos/ux-portfolios-hiring/) · [Mobile Excellence criteria](https://www.awwwards.com/mobile-excellence-guidelines.pdf)

## Design system and technical choices

Graphite surfaces, warm ivory text and amber highlights tie the map, project illustrations and controls together. The light theme uses paper tones. Locally served DM Sans carries interface text and Instrument Serif italic marks editorial headings. The OFL licenses are distributed alongside the fonts. Original contour artwork uses static SVG. The case-study charts use documented values and the Night Shift preview comes from the project’s existing in-game capture.

Static HTML preserves existing links, native browser history, PDF delivery and hosting behavior. CSS handles layout and honors reduced motion. Small page-specific scripts handle the map, archive and lab. A framework or GPU renderer would add runtime work to interactions that depend on links, buttons, a small amount of state and native disclosure elements. Project summaries are maintained in the presentation fields of the existing evidence manifest. Run `python write_index.py` to refresh card copy or pass `--check` to detect drift. The archive is fully present before JavaScript executes.

The public [aging-clock repository](https://github.com/brandonduplantier-juice/aging-clock), [NHANES analysis](https://github.com/brandonduplantier-juice/nhanes-phenoage), [Loadout Oracle](https://github.com/brandonduplantier-juice/loadout-oracle) and [CraftPath](https://github.com/brandonduplantier-juice/CraftPath) were checked for the cited cohort, error, catalog-matching and solver claims. Private projects use their existing approved case records. New Normal describes Android health recording and optional routine reminders. Device verification and medical prediction remain outside its demonstrated scope.

## Task-based usability checks

These are evaluator walkthroughs and browser checks. No external recruiter or assistive-technology user participated.

| Visitor | Observed task |
|---|---|
| Five-second recruiter | At 1440 × 900 the name, role, availability, contact and résumé controls all appeared above the fold. Time to human comprehension was unmeasured. |
| Thirty-second recruiter | Each of six role links opened a dedicated page with a directly downloadable PDF. All six returned a PDF signature. |
| Front-end engineering manager | Operated the architecture inspector, switched chart units and exercised failure, retry and reset in the workflow simulation. |
| Software engineering manager | The engineering pathway exposed 12 projects and its targeted résumé. The lead case linked to individual contributions and engineering decisions. |
| AI and automation manager | The pathway listed 25 projects. The atlas linked directly to a held-out model comparison and the private workflow framework. |
| Data analytics manager | The pathway listed 12 projects. The client analytics case and lab identified 927 and 3,020 as annual visits for their respective years. |
| QA manager | The QA pathway led to eight projects. A browser journey reached New Normal and its linked Data Validation skill evidence. |
| Bioinformatics researcher | Seven pathway projects were available. Combining seven archive facets isolated the aging-clock study and survived a reload. |
| Mobile visitor | A touch-enabled 390 px browser opened the navigation, entered the lab and selected a map point by touch. |
| Keyboard-only visitor | The first Tab reached the skip link. Arrow keys selected a map point and Tab then reached its associated project. All technology filters activated with Enter. |

## Verification and limits

- All 42 root HTML pages were checked at 320, 390, 768, 1024, 1440 and 1920 px. All 252 checks fit the viewport. Static tests checked headings, fragments, internal links, assets, 30 case studies, 16 retained sections per case and six targeted PDFs.
- Six Chrome browser journeys exercised the 14 technology filters, project search, keyboard activation, reload, Back, empty states, pathways, skill evidence, lab controls and theme persistence. Additional smoke journeys passed in Chrome 158, Edge 158, Firefox 159 and Playwright WebKit 27.2 on Windows. Native Safari and a physical mobile device were unavailable.
- The automated WCAG A/AA scanner initially found accessible names that differed from visible map and brand labels. After correction, ten representative pages in two themes returned zero violations for the scanned rule set. This is partial WCAG evidence. A human screen-reader assessment remains outstanding. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- A local mobile Lighthouse 13.6.0 homepage run scored 100 in performance, accessibility, best practices and SEO. Its LCP was 1.8 seconds, TBT 0 ms and CLS 0. Field LCP, INP and CLS require real visitor data. No tracking or monitoring subscription was added.
- The external-link probe found 19 HTTP 200 responses among 22 unique links. Two hosted application probes timed out and LinkedIn returned 999 to automation. Source links remain available. A successful HTTP response is transport evidence only.
- The deployment baseline is `24ee7ec95227eee864633c6adc1676ff62f82210`. Roll back by reverting the redesign merge or restoring the previous existing Netlify deploy. This release only changes static portfolio content and its tests.
