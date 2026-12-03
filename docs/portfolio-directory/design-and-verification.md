# Portfolio directory release

The previous homepage featured six projects and sent visitors to an archive labeled “Work.” All 30 archive links opened a case study. Several older studies were buried inside a combined project, and several public contributions had no entry. The [inventory](project-inventory.md) records the disposition and direct public URL of each case.

| View | Previous homepage | New homepage | Directory opened from hero |
| --- | --- | --- | --- |
| Desktop | [Before](before-1440.webp) | [After](after-1440.webp) | [Directory](directory-1440.webp) |
| Mobile | [Before](before-390.webp) | [After](after-390.webp) | [Directory](directory-390.webp) |

## Design and editorial decisions

- A visitor can go directly from “View All Projects” to the complete list below the six featured projects. “Projects” is visible even with the mobile menu closed. Every case offers two routes back to the list.
- The directory uses text rows and category headings. The featured area keeps the site’s existing visual language, original illustrations, actual project imagery, motion preferences and Capability Atlas. Each project has one row. Search includes skills, secondary categories and historical names. Filters reveal relevant collapsed groups and clearing the filter restores the visitor’s earlier choices.
- The readmission pages distinguish the shared dataset, the tool-specific studies and the separate CMS policy analysis. The Grammy case describes website traffic. Scope notes distinguish a public team source, a specific upstream contribution, private prototypes, coursework and deployed products. The case-study appendices point to one authorship disclosure.
- The design review considered how generic portfolios converge on similar surfaces, along with public portfolios that foreground an author’s specific work. The resulting change was to give visitors recognizable project names and a plain project index without introducing another animated navigation system. [Microsoft Research](https://www.microsoft.com/en-us/research/publication/interrogating-design-homogenization-in-web-vibe-coding/) · [Brittany Chiang](https://brittanychiang.com/) · [Paco Coursey](https://paco.me/)

## Walkthrough

These are simulated review perspectives. No external hiring manager, designer or user participated.

| Perspective | What the walkthrough examined |
| --- | --- |
| Recruiter and first-time visitor | Find the complete list without learning the Atlas. The hero states the project count and takes one click to reach every entry. |
| Hiring manager | Distinguish a shipped artifact, a private prototype and a team contribution. Each row names the work and the case explains the available evidence. |
| Front-end designer | Review type, spacing, repeated surfaces and contrast across case pages. The directory uses a compact editorial index and retains the six richer feature treatments. |
| Software engineer | Follow the real source from a case and return to the full list. Shared evidence and related studies expose the relationships between implementations. |
| UX researcher | Select an overlapping category, test a zero-result search and clear it. Clearing restores group preferences. Direct links work with JavaScript off. |
| Mobile visitor | Discover Projects before opening the menu, tap a case and return through its breadcrumb. Search, filters and summaries fit the viewport. |

## Browser, accessibility and publication checks

- Browser walkthrough of the earlier live archive covered all 30 links. The new local walkthrough opened each of the 44 project links using a desktop mouse and a touch-enabled phone viewport, checked the case title and followed the directory breadcrumb back.
- The local layout sweep captured 168 first-viewport images across 56 pages at desktop, tablet and phone sizes. Six widths from 320 to 1920 px produced 336 overflow checks. The browser reported no horizontal overflow or uncaught page errors. Screenshots provide rendered-layout evidence. They do not establish usability for real visitors.
- Automated axe WCAG A/AA checks on ten representative pages in both themes found zero violations for the scanned rules. Browser regressions also exercise keyboard navigation, reduced motion, filters, the Atlas, the Lab, theme persistence and recovery from empty search results. A human screen-reader assessment and physical mobile testing remain outstanding.
- All seven downloadable résumé files matched the staged originals byte for byte. The build stages visitor-facing HTML, styles, scripts, illustrations, public evidence and résumés. Tests, internal guidance, project working files and repository documentation stay in Git. A targeted scan found no recognized credential formats or personal home-directory paths in the staged release. Seven PDFs had no phone-number matches, and checked images had no GPS tags. One personal filesystem path was removed from an analytics README.
- Source and demo links were checked separately. The two hosted game tools responded successfully after a longer cold-start allowance. LinkedIn rejected automated requests with HTTP 999. A third-party page returning success does not establish that every on-page feature or shared dashboard is available to every visitor.
- To roll back, restore the prior Netlify deploy or revert the release merge. The previous production commit was `9e94a7e7c11d81bf3e3c245bb0ae76fb1121efe4`.

## Recruiter-facing editorial follow-up

All 56 public HTML pages were opened with the case-study appendices expanded. The revised homepage leads with work for a western Alaska search and rescue team and an independent tailoring business. Each hiring pathway starts with projects relevant to that role. The skills index, contact details and résumé are reachable from every footer.

The employee attrition and readmission case studies include images rendered from the original Power BI exports. The captions identify the datasets and link to the source PDFs. The role-specific résumés keep the public education and employment record and include clickable contact, portfolio and case-study links. Legacy case-study section IDs remain available.

The local browser walkthrough covered all 44 projects on desktop and touch-emulated mobile. The responsive sweep found no horizontal overflow at six widths. Ten pages in two themes returned zero automated accessibility violations. These checks do not measure employer response.
