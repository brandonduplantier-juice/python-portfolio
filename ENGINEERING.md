# Engineering guide

## 1. Project orientation

Project folders hold analytics and learning work; root index.html and case-study pages present the portfolio; `img/` holds imagery. Read README.md. Timestamped HTML backups require reference and history checks before removal. Verify public links and avoid adding private information.

## 2. Development workflow

1. Read the README (if present) and applicable project-specific instructions; inspect current status and open work.
2. Start from the appropriate current integration branch. Use feature/, fix/, docs/, refactor/ or release/ branches as appropriate.
3. Define acceptance criteria; implement focused changes and corresponding tests.
4. Run documented formatting, tests, build and security checks applicable to the change. Record actual results and blockers.
5. Open a pull request with scope, test evidence, risks and rollback notes. Review before merging; retain history.
6. Update relevant documentation and release notes. Follow existing deployment procedures; never deploy by assumption.

## 3. Documentation conventions

README is the entry point where available. Prefer linked architecture, status, roadmap, testing, deployment and handoff documents where useful. Reuse existing equivalents rather than duplicating them. Keep project-native paths and existing naming conventions until a tested migration is warranted.

## 4. Quality and security

Never commit secrets, personal data or local credentials. Use existing dependency and environment conventions. Do not fabricate test results, feature completion or deployment status. Avoid destructive changes and preserve production interfaces. Existing project-specific rules take precedence.

## 5. Pull request checklist

- [ ] Scope and acceptance criteria documented.
- [ ] Relevant tests added or updated; actual results recorded.
- [ ] Security, privacy and compatibility considered.
- [ ] Documentation updated when needed.
- [ ] Deployment and rollback implications recorded.

## December 3: flagship and work-sample expansion

UNPHUCKED is promoted with eight intact original synthetic Android captures, 13 scoped module records, 40 linked skills and five career pathways. The source audit inventories 3,483 files and inspects selected implementation contracts and release/test reports; it is not a claim that every source line was independently certified. Captures (8e18ca9), recorded app checks (e6aa802) and later source (83748c0) are deliberately distinguished.

Work Samples & Lab provides 22 curated entries, five shareable filter facets, nine new interactive/calculation examples and a simplified commerce-boundary explanation, public source links, two downloadable engineering documents, and a 44-project publication inventory. Three targeted resumes now include scoped UNPHUCKED work. Existing case-study URLs, six pathways, seven resume variants and Portfolio 3.2 interactions remain.

Publication excludes private engines, repositories/APKs, merchant/operational/personal records, credentials, internal security findings and novel implementation details. New interactive examples use fictional local state and independent standard models. AI-assisted contribution is explicit. Invalid newer screenshot files were excluded; the eight published originals retain SHA-256 provenance.

Regenerate with `python write_index.py`, `python tools/build_work_samples.py`, and (when documents change) `python tools/build_professional_artifacts.py`. Build the allowlisted public directory using `python tools/build_public.py`. Model/publication tests and Chrome/Firefox browser checks cover calculations, stale approvals, retry deduplication, filter facets, 320–2560px layouts, gallery stability and PDF rendering/downloads.

Release acceptance requires passing CI, preview inspection and production verification. Rollback: revert this feature merge to the preceding production commit 35f4f6c365ce55523c3cf423819fb157798244f3 and let Netlify deploy the restored main tree. Private application source and historical application materials are untouched.

## Portfolio Intelligence and beauty evidence: December 3

This additive release retains 37 project families and extends the directory to 11 companion studies, with 28 curated samples. Omega and Portfolio Intelligence have qualified engineering studies, generic architecture and expandable timelines. The beauty platform now has separate storefront, Look Studio and merchant studies. Look Studio uses genuine local-QA captures with a separately generated fictional adult portrait, plus a clearly labeled three-state screenshot walkthrough. The storefront capture replaces original media with original code-native fictional artwork. The merchant example is newly written independent code; no live dashboard or private renderer is exposed.

The owner conditionally authorized sanitized verified publication after IP, privacy, security and accuracy review. All 47 original portraits and screenshots containing them remain held. The private registry identifies restricted source image variants; the public build rejects their exact Git-blob hashes. The public `asset-approval-registry.json` binds every served file to reviewed SHA-256 bytes, using LF normalization for text. New or changed assets fail closed until individually reviewed and the registry is deliberately updated. This is a review mechanism, not automated legal clearance or a security certification.

Generators, in order: `python tools/build_beauty_showcases.py`, `python write_index.py`, `python tools/build_work_samples.py`, `python tools/build_timelines.py`. All four `--check` modes must pass. `python tools/build_public.py` creates only the approved package. `python tools/publication_safety.py` checks candidate Git paths; negative tests exercise changed/unregistered assets and private/secret canaries. CI artifacts are limited to browser test results, reports and Lighthouse outputs produced from the public build. The private service, raw source audits, QA source copy, evidence ledger and runtime stay outside this Git worktree.

The separate service passed 32 controlled tests and reconciled all 34 owned GitHub repositories plus the local service without access errors. Monitoring does not imply deep source review. Newly discovered repositories are queued for review, not silently registered or published. Twelve matching active workspaces have pre-commit fingerprint capture. The retained Windows task name now runs hourly plus at sign-in, with a separate 15-minute local capture and a cross-process lock. Recovery tests cover offline fixtures, process interruption, SQLite restart and OS-released locks. Scheduled XML verifies repetition and catch-up configuration; the actual computer was not rebooted or disconnected for a live outage drill.

No paid model calls, new hosting or recurring Actions jobs were introduced. Existing standard GitHub CI runs in the public portfolio repository. Automatic remote proposals, pushes, merges and production deployments remain disabled in the monitoring service. Manual immediate refresh is documented in the private service README (`python runner.py`); refresh never authorizes publication.

Release acceptance requires green Chrome/Firefox regression, rendered inspection and exact Netlify production-commit verification. Rollback target: 8f34eca794d1e331c5d06bf76c8da744d20c9262. Production verification is recorded separately; do not infer release success from a commit alone.

## December 23: directory consolidation, Life Revised update and repository evidence

Owner-directed release. The seven tool-specific readmission studies carry `"folded": true` in project-evidence.json. Folded studies stay published and are linked from their parent study, but `write_index.py` leaves them out of the home directory, the archive and the counts, which are now 37 projects and 4 companion studies (41 listed, 48 published records). The community automation study moved to `case-study-community-automation.html` with project id `community-automation`; no redirect is kept from the old address. UNPHUCKED is presented as Life Revised, its name since December 23, with a dated update rendered from `current_update` in unphucked-evidence.json; the page address, capture files and December 3 review keep the earlier name. Eight private projects gained a `repository_evidence` block (counts taken from each private repository at a named checkpoint, plus test descriptions or a short test excerpt) rendered by `tools/build_timelines.py`. Tests were read, not run.

The approval registry was re-bound to the changed and new files on the owner's instruction, without a separate human review of each file. Resume PDFs and the engineering brief PDF still use the earlier app name. Rollback: revert this merge to 622630a and let Netlify deploy the restored main tree.

## December 23, second release: Life Revised rename completed and project refresh

The app's public files now use the new name: `case-study-life-revised.html`, `life-revised-evidence.json`, `img/life-revised-*`, `samples/life-revised-*` and `tools/life_revised_showcase.py`, with 301 redirects from the two old page addresses in netlify.toml. The project id is `life-revised-money-body-and-life-app`. The three generated resumes, `resume.pdf` (a copy of the software engineering resume) and both briefs were rebuilt with `tools/build_professional_artifacts.py`. Earlier sections of this guide keep the names in use when they were written.

Every project with a GitHub repository was checked for pushes after its last review. CraftPath, Omega and the beauty platform had new work and gained a `verified_update`; the beauty platform also gained `repository_evidence`. The only other activity was two automated dependency updates in career-ops, which changed nothing on its page. Amazon sourcing, Funding operations and Portfolio Intelligence have no GitHub repository to count from and are unchanged. Rollback: revert to 06e18e1.

## December 23, third release: search and rescue repository counts

The search and rescue study gained a `repository_evidence` block with counts only (commits, branches, files, test modules) and four behaviors the page already described. Figures come from the owner's working copy of the organization's private repository, last synced August 6, 2026. No code, names, infrastructure or mission data were added, and the wording added here was not separately reviewed by the organization. Rollback: revert to 72873c0.
