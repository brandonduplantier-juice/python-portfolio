"""Build owner-public portfolio briefs and three role-specific resumes.

Uses public evidence metadata and approved resume text, never private logs or
repository contents. Requires reportlab. Review rendered pages after rebuilding.
"""
from functools import partial
from html import escape
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

ROOT=Path(__file__).resolve().parents[1]
INK=colors.HexColor('#202a28'); GOLD=colors.HexColor('#855016'); MUTED=colors.HexColor('#52605a')
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='BriefTitle',fontName='Helvetica-Bold',fontSize=23,leading=27,textColor=INK,spaceAfter=16))
styles.add(ParagraphStyle(name='BriefBody',fontName='Helvetica',fontSize=10.2,leading=14.8,textColor=INK,spaceAfter=9))
styles.add(ParagraphStyle(name='BriefHead',fontName='Helvetica-Bold',fontSize=13,leading=17,textColor=GOLD,spaceBefore=14,spaceAfter=8))
styles.add(ParagraphStyle(name='SmallNote',parent=styles['BriefBody'],fontSize=8.5,leading=12,textColor=MUTED))

def text(s,style='BriefBody'):
    from editorial import prohibited
    if prohibited(s):raise ValueError('Prohibited punctuation in generated document')
    return Paragraph(escape(s),styles[style])

def footer(canvas,doc):
    canvas.setStrokeColor(colors.HexColor('#bdc0b7'));canvas.line(42,37,570,37)
    canvas.setFont('Helvetica',8);canvas.setFillColor(MUTED)
    canvas.drawString(42,25,'Brandon Duplantier | Portfolio evidence | Prepared December 3, 2026')
    canvas.drawRightString(570,25,str(doc.page))

def build(file,story):
    doc=SimpleDocTemplate(str(ROOT/file),pagesize=(612,792),rightMargin=42,leftMargin=42,topMargin=40,bottomMargin=50,title=file.stem.replace('-',' ').title(),author='Charles Brandon Duplantier')
    doc.build(story,onFirstPage=footer,onLaterPages=footer,canvasmaker=partial(Canvas,invariant=1))

def table(rows,widths):
    result=Table([[text(cell,'SmallNote') for cell in row] for row in rows],colWidths=widths,hAlign='LEFT')
    result.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BACKGROUND',(0,0),(-1,0),colors.HexColor('#efede5')),('LINEBELOW',(0,0),(-1,-1),.4,colors.HexColor('#bdc0b7')),('LEFTPADDING',(0,0),(-1,-1),9),('RIGHTPADDING',(0,0),(-1,-1),9),('TOPPADDING',(0,0),(-1,-1),8),('BOTTOMPADDING',(0,0),(-1,-1),8)]))
    return result

def briefs():
    story=[text('Life Revised','BriefTitle'),text('Engineering evidence brief | Private Android development','BriefHead'),text('A newly prepared portfolio summary of inspected project source and dated records. This is not a release announcement, a new run of the application test suites or an independent security certification.'),text('Personal contribution','BriefHead'),text('Brandon defined product and privacy requirements, cross-domain workflows, review and recovery behavior, and acceptance criteria. AI coding assistants implemented software under his direction. The evidence does not imply unaided proficiency in every implementation language.'),text('Source and build are separate facts','BriefHead'),table([['Checkpoint','What it supports'],['83748c0 | integration branch | inspected Dec 3','Later mobile/API implementation, including nutrition and productivity increments. Not proof that every feature is enabled or device-verified.'],['8e18ca9 | Nov 28-29 internal synthetic candidate','Eight intact emulator captures used in the portfolio: Today, Money, Body, Life, Training, Appearance, Coach and Settings.'],['e6aa802 | Nov 30 frozen candidate report','Recorded test results below. These do not replace a complete physical-device/iOS acceptance or independent security review.']],[180,348]),text('Engineering scope','BriefHead'),text('React Native, Expo and TypeScript: mobile components, design tokens, state and typed service contracts. Python, Django REST Framework and PostgreSQL: owner-scoped API work, validation and database migrations. Local-first modules: platform-backed encryption, guarded record movement and recovery, with activation and verification boundaries.'),text('Demonstrated problem framing','BriefHead'),text('Differentiate a missing amount from zero; retain request identity across ambiguous retries; refuse stale approvals; preserve later edits during undo; separate bill review from payment; use measured recipe yields and keep unavailable nutrient values unknown.'),PageBreak(),text('Validation and limitations','BriefTitle'),table([['Recorded check at e6aa802','Result reported on Nov 30'],['Mobile Jest suite','3,094 tests passed; 37 skipped. 219 suites passed; three skipped.'],['SQLite backend suite','1,476 tests OK; 48 skipped.'],['Live-server E2E on isolated PostgreSQL','Three suites; 37 tests passed.'],['Portfolio source review','Tracked-tree inventory, selected implementation/test contracts, candidate records, feature matrix and readiness reports inspected. App suites not rerun for this brief.']],[260,268]),text('What the records do not establish','BriefHead'),text('No public launch, comprehensive physical-device or iOS acceptance, fully activated local-first migration, useful on-device model operation, banking/payment integration, clinical validation or independent security certification is established. Current rule-based behavior must not be relabeled as AI. Server-backed and gated local-first paths coexist.'),text('Public samples and their scope','BriefHead'),text('The screenshot viewer contains actual earlier synthetic captures. Approval/undo, duplicate-retry, missing-budget and measured-portion examples are new independent portfolio implementations with fictional data. They do not expose private application engines or simulate a production customer session.'),Paragraph('<link href="https://brandonpython.netlify.app/case-study-life-revised">Open the case study and work samples</link>',styles['BriefBody']),text('Publication boundary','BriefHead'),text('Private source, novel planning logic, security implementation details, signing/release artifacts and personal records remain withheld. No repository visibility changed. Damaged screenshot files were excluded rather than presented as valid evidence.'),text('Evidence provenance','BriefHead'),text('Original private project records: corrected internal Android acceptance (8e18ca9), consolidated candidate v6 report (e6aa802), feature-verification/readiness matrices and implementation checkpoint 83748c08d2bad7ecf5bb86c38127a4628d54a540. Full private paths, logs, infrastructure and sensitive details are intentionally omitted.','SmallNote')]
    build(Path('samples/life-revised-engineering-brief.pdf'),story)
    story=[text('Portfolio work-sample test plan','BriefTitle'),text('New acceptance specification | December 3, 2026','BriefHead'),text('This plan applies to the independent public portfolio examples. It is not a historical QA result for Life Revised, a controller device or a scientific model. Synthetic inputs only; no private engines, network writes or personal records.'),table([['Scenario','Required result'],['Prepare -> approve -> approve again','One revision-changing write; a second approval must not apply twice.'],['Prepare -> later edit -> approve','Stale proposal refused. Later value retained.'],['Approve -> later edit -> undo','Undo refused. No later user edit overwritten.'],['Apply with lost reply -> retry same identity','One applied record, multiple attempts, receipt recovered without a duplicate.'],['Blank budget amount / known zero','Blank produces unknown. Known zero remains a legitimate value.'],['Measured batch 600g / portion 150g / 1200kcal','300kcal. Zero/negative yield, excessive portion and missing total are handled explicitly.'],['Deadzone, signs and endpoints','Output zero inside the deadzone; symmetric signed curve; endpoints -1 and 1 retained. No hardware claim.'],['Independent trials / zero denominators','Bounded probability; zero-trial case; undefined precision/recall handled without invented values.'],['Published count below five','Exact low cell not displayed; generic rule is not represented as a complete privacy system.']],[250,278]),text('Browser and publication checks','BriefHead'),text('Exercise controls, validation and source excerpts with keyboard and touch, both themes and reduced motion. Confirm every sample has an origin and limitation, all captures render, downloads contain the intended artifact, filters and shareable URLs work, and no control moves unrelated content unexpectedly.'),text('Regression boundary','BriefHead'),text('Retain all 48 case studies, seven resume render/download routes, six career pathways, Atlas geometry and original Lab controls. Review any failure before release; do not infer successful deployment from a submit action or HTTP status alone.'),Paragraph('<link href="https://github.com/brandonduplantier-juice/python-portfolio/tree/main/tests">Inspect the actual unit and browser tests</link>',styles['BriefBody'])]
    build(Path('samples/portfolio-test-plan.pdf'),story)

def resumes():
    for name in ['software-engineering','software-qa','ai-automation']:
        paragraphs=(ROOT/'resumes'/f'{name}.txt').read_text(encoding='utf-8').strip().split('\n\n')
        story=[]
        for i,paragraph in enumerate(paragraphs):
            if i==0:style=ParagraphStyle('Name',fontName='Helvetica-Bold',fontSize=18,leading=21,spaceAfter=6,textColor=INK)
            elif paragraph.isupper():style=ParagraphStyle('Heading',fontName='Helvetica-Bold',fontSize=10,leading=13,spaceBefore=7,spaceAfter=4,textColor=INK)
            else:style=ParagraphStyle('Body',fontName='Helvetica',fontSize=9.7,leading=12.2,spaceAfter=5,textColor=INK)
            story.append(Paragraph(escape(paragraph).replace('\n','<br/>'),style))
        doc=SimpleDocTemplate(str(ROOT/'resumes'/f'{name}.pdf'),pagesize=(612,792),rightMargin=36,leftMargin=36,topMargin=32,bottomMargin=32,title=name.replace('-',' ').title()+' resume',author='Charles Brandon Duplantier')
        doc.build(story,canvasmaker=partial(Canvas,invariant=1))

if __name__=='__main__':
    briefs();resumes();print('Two public briefs and three targeted resumes built; rendered review required.')
