"""Build the curated work-sample directory and individual shareable examples.

Sources: work-samples.json and project-evidence.json. No private repository is
required to build the public site. Run --check to detect stale generated pages.
"""
import argparse
import csv
import io
import json
import re
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PATHWAYS = {'software-engineering':'Software engineering', 'software-qa':'Software QA',
            'ai-automation':'AI and automation','data-analytics':'Data analytics',
            'business-operations':'Business operations','bioinformatics':'Bioinformatics'}


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def labels(values):
    return '<div class="skills">' + ''.join(f'<a class="skill" href="skills.html#{slug(v)}">{e(v)}</a>' for v in values) + '</div>'


def input_field(label, name, value, *, minimum=0, maximum=10000, step=1):
    return f'<label>{label}<input name="{name}" type="number" value="{value}" min="{minimum}" max="{maximum}" step="{step}"></label>'


def demo_body(kind):
    if kind == 'review':
        return '<div class="lab-controls"><button data-review="propose">Prepare proposal</button><button data-review="approve">Approve</button><button data-review="edit">Save a later edit</button><button data-review="undo">Undo</button><button data-review="reset">Reset example</button></div><dl class="sample-readout"><dt>Routine estimate</dt><dd id="review-value">30 minutes · revision 1</dd><dt>Proposed change</dt><dd>20 minutes, only after approval</dd></dl><p class="sample-result" id="review-result" role="status">Prepare a proposal. Nothing changes until you approve.</p>'
    if kind == 'replay':
        return '<label class="check-label"><input id="lose-reply" type="checkbox" checked> Lose the reply after the simulated write</label><div class="lab-controls"><button id="replay-send">Send / retry the same event</button><button id="replay-reset">Reset example</button></div><dl class="sample-readout"><dt>Attempts</dt><dd id="replay-attempts">0</dd><dt>Applied records</dt><dd id="replay-records">0</dd></dl><p class="sample-result" id="replay-result" role="status">No requests sent. This example makes no network calls.</p>'
    if kind == 'budget':
        return '<form class="example-inputs" data-model="budget">'+input_field('Monthly income ($)','income',3000,step='.01')+input_field('Planned bills ($): clear to mark unknown','bills',1800,step='.01')+'</form><p class="sample-result" data-result role="status">Enter known amounts to calculate the remaining estimate.</p>'
    if kind == 'portion':
        return '<form class="example-inputs" data-model="portion">'+input_field('Measured finished batch (g)','batch',600,minimum=1)+input_field('Weighed portion (g)','grams',150,minimum=1)+input_field('Whole-batch energy (kcal): clear if unknown','total',1200)+'</form><p class="sample-result" data-result role="status">A 150 g portion is one quarter of a measured 600 g batch.</p>'
    if kind == 'curve':
        return '<form class="example-inputs" data-model="curve">'+input_field('Synthetic input (−1 to 1)','input',.5,minimum=-1,maximum=1,step='.01')+input_field('Deadzone','deadzone',.15,maximum=.8,step='.01')+input_field('Response exponent','exponent',2,minimum=.25,maximum=4,step='.25')+'</form><svg class="curve-chart" viewBox="0 0 400 220" role="img" aria-label="Response curve. Input runs left to right from minus one to one; output runs bottom to top."><path class="chart-axes" d="M20 110H380M200 10V210"/><path id="response-path" class="chart-line"/><circle id="response-point" r="5"/></svg><p class="sample-result" data-result role="status">Adjust the controls to inspect normalized output.</p>'
    if kind == 'probability':
        return '<form class="example-inputs" data-model="probability">'+input_field('Chance per independent trial (%)','chance',10,maximum=100,step='.1')+input_field('Number of trials','trials',10,maximum=1000)+'</form><p class="sample-result" data-result role="status">Ten independent attempts at 10% each do not make success certain.</p><div class="probability-track" aria-hidden="true"><span id="probability-bar"></span></div>'
    if kind == 'classification':
        return '<form class="example-inputs" data-model="classification">'+''.join(input_field(label,name,value) for label,name,value in [('True positives','tp',8),('False positives','fp',2),('False negatives','fn',4),('True negatives','tn',16)])+'</form><p class="sample-result" data-result role="status">Inspect the effect of false positives and false negatives.</p>'
    if kind == 'public-count':
        return '<form class="example-inputs" data-model="public-count">'+input_field('Synthetic category count','count',3)+'</form><p class="sample-result" data-result role="status">Counts below five are not published exactly.</p><p><a href="samples/small-counts.py" download>Download the previously published Python excerpt</a></p>'
    if kind == 'commerce-boundary':
        return '<div class="architecture-lanes"><section><h2>Storefront</h2><p>Public product discovery and shopping interfaces.</p><details><summary>Inspect the boundary</summary><p>Display product information without exposing merchant-only operations.</p></details></section><section><h2>Merchant tools</h2><p>Authenticated inventory, orders and reporting responsibilities.</p><details><summary>Inspect the boundary</summary><p>Check authorization before accepting an operational change; do not infer a role from a hidden UI button.</p></details></section><section><h2>Record layer</h2><p>Validated, transaction-aware business records.</p><details><summary>Inspect the boundary</summary><p>Handle missing data and failed writes explicitly. This diagram omits private schemas, credentials, algorithms and infrastructure.</p></details></section></div>'
    return ''


def render(check=False):
    samples = json.loads((ROOT/'work-samples.json').read_text(encoding='utf-8'))
    projects = json.loads((ROOT/'project-evidence.json').read_text(encoding='utf-8'))
    by = {p['id']:p for p in projects}
    updates = {}
    base = (ROOT/'lab.html').read_text(encoding='utf-8')
    head = base[:base.index('<main ')]
    head = head.replace('<script defer src="studio/lab.js"></script>', '')
    foot = base[base.index('<footer '):]
    # The extra stylesheet is only loaded by sample surfaces, not the homepage.
    if 'studio/samples.css' not in head:
        head = head.replace('</head>','<link rel="stylesheet" href="studio/samples.css"><script type="module" src="studio/samples.js"></script></head>')
    cards=[]
    for s in samples:
        meta = json.dumps({k:s[k] for k in ['skills','technologies','projects','pathways','type']})
        cards.append(f'<article class="sample-card" data-sample="{e(meta)}"><p class="eyeline">{e(s["type"])}</p><h3><a href="{e(s["url"])}">{e(s["title"])}</a></h3><p>{e(s["description"])}</p><p class="sample-origin">{e(s["source"])}</p>'+labels(s['skills'][:3])+'</article>')
        if not s['body']:
            continue
        links=''.join(f'<a href="{by[p]["file"]}">{e(by[p]["presentation"]["name"])}</a>' for p in s['projects'])
        routes=''.join(f'<a href="pathway-{p}.html">{PATHWAYS[p]}</a>' for p in s['pathways'])
        title=e(s['title'])
        pagehead=re.sub(r'<title>.*?</title>',f'<title>{title}: Work sample</title>',head)
        pagehead=re.sub(r'<meta name="description" content="[^"]*"','<meta name="description" content="'+e(s['description'][:190],quote=True)+'"',pagehead)
        content=f'''<main id="main" tabindex="-1"><header class="frame page-head"><a class="crumb" href="lab.html#work-samples">← Work Samples &amp; Lab</a><p class="eyeline">New portfolio example / Synthetic data</p><h1>{title}</h1><p>{e(s['description'])}</p>{labels(s['skills']+s['technologies'])}</header>
<div class="frame sample-layout"><section class="interactive-sample" aria-label="Interactive work sample" data-example="{s['body']}">{demo_body(s['body'])}<noscript><p>The controls need JavaScript. The explanation and downloadable source remain available.</p></noscript></section>
<aside class="sample-notes"><h2>What this demonstrates</h2><p>{e(s['description'])}</p><h3>Origin and contribution</h3><p>{e(s['source'])}</p><p>{e(s['contribution'])}</p><h3>Boundary</h3><p>{e(s['limitation'])}</p><h3>Publication review</h3><p>{e(s['safety'])}. {e(s['sanitization'])}</p><div class="sample-project-links">{links}{routes}</div></aside></div>
<section class="frame band code-sample"><h2>Inspect the implementation</h2><p>This is newly created portfolio code, not an excerpt from a private application. Tests exercise the same functions used by these controls.</p><p><a href="studio/sample-models.mjs" download>Download JavaScript examples</a> · <a href="https://github.com/brandonduplantier-juice/python-portfolio/blob/main/tests/sample-models.test.mjs">Read the unit tests ↗</a></p><button class="copy-code" type="button" hidden>Copy source excerpt</button><pre><code data-code-kind="{s['body']}">The source excerpt is also available in the download above.</code></pre><p class="copy-status" role="status"></p></section></main>'''
        if s['body'] == 'commerce-boundary':
            content = re.sub(r'<section class="frame band code-sample">.*?</section>', '', content, flags=re.S)
        updates[ROOT/s['url']]=pagehead+content+foot
    options={
        'skill':sorted({v for s in samples for v in s['skills']}),
        'technology':sorted({v for s in samples for v in s['technologies']}),
        'project':[(p['id'],p['presentation']['name']) for p in projects],
        'pathway':list(PATHWAYS.items()),
        'type':sorted({s['type'] for s in samples}),
    }
    form='<form id="sample-filters" class="sample-filters" role="search" aria-label="Work samples" hidden><label>Search work samples<input name="q" type="search" placeholder="Try offline, SQL or mobile"></label>'
    for key, values in options.items():
        form+=f'<label>{key.title()}<select name="{key}"><option value="">All {"technologies" if key == "technology" else key+"s"}</option>'
        for value in values:
            val,label=value if isinstance(value,tuple) else (value,value)
            form+=f'<option value="{e(val)}">{e(label)}</option>'
        form+='</select></label>'
    form+='<button class="clear" type="reset">Clear sample filters</button></form>'
    directory=f'''<!-- work samples --><section id="work-samples" class="frame band" aria-labelledby="samples-title"><div class="section-intro"><div><p class="eyeline">WORK SAMPLES</p><h2 id="samples-title">Inspect the <em>work.</em></h2></div><a href="samples/work-sample-inventory.csv" download>Download sample inventory</a></div><p class="samples-intro">Real application captures, original public artifacts and small interactive examples. Every sample identifies its source, contribution and limitations. Private engines and personal records stay private.</p>{form}<p id="sample-status" role="status">Showing all {len(samples)} curated samples</p><div class="sample-grid">{''.join(cards)}</div><p id="sample-empty" hidden>No matching samples. Clear a filter or try another term.</p><details class="publication-notes"><summary>Publication boundaries and withheld material</summary><p>Private code, health or financial records, operational rescue information, release credentials and potentially protectable implementations are excluded. Generic demonstrations do not reveal those engines.</p><a href="sample-inventory.html">Read the full project review and withheld inventory →</a></details></section><!-- end work samples -->'''
    if '<!-- work samples -->' in base:
        base=re.sub(r'<!-- work samples -->.*?<!-- end work samples -->',lambda _:directory,base,flags=re.S)
    else:
        pos=base.index('</header>',base.index('<main '))+len('</header>')
        base=base[:pos]+directory+base[pos:]
    if 'studio/samples.css' not in base:
        base=base.replace('</head>','<link rel="stylesheet" href="studio/samples.css"><script type="module" src="studio/samples.js"></script></head>')
    updates[ROOT/'lab.html']=base
    # Public inventory deliberately excludes private paths, private source and internal instructions.
    review=json.loads((ROOT/'publication-review.json').read_text(encoding='utf-8'))
    table=[]
    for s in samples:
        names=', '.join(by[p]['presentation']['name'] for p in s['projects'])
        table.append('<tr>'+''.join('<td>'+text+'</td>' for text in [e(names),f'<a href="{e(s["url"])}">{e(s["title"])}</a>',e(s['type']),e(', '.join(s['skills'])),e(s['source']),e(s['safety']),e(s['sanitization']),e(', '.join(PATHWAYS[p] for p in s['pathways'])),'Rendered/interactive checks recorded in the release verification report; original project test records retain their dates.'])+'</tr>')
    withheld=''.join(f'<li><strong>{e(w["project"])}: {e(w["sample"])}</strong><p>{e(w["classification"])}. {e(w["reason"])}</p></li>' for w in review['withheld'])
    audit=''.join('<tr><td><a href="'+p['case_study']+'">'+e(p['name'])+'</a></td><td>'+e(', '.join(p['demonstrated_skills']))+'</td><td>'+e(p['sample_review'])+'</td><td>'+e(p['decision'])+'</td></tr>' for p in review['projects'])
    updates[ROOT/'sample-inventory.html']=re.sub(r'<title>.*?</title>','<title>Work sample inventory: Brandon Duplantier</title>',head)+f'<main id="main" class="frame inventory-main"><a class="crumb" href="lab.html#work-samples">← Work Samples</a><h1>Evidence and publication inventory</h1><p>Reviewed December 3, 2026. {len(samples)} curated samples; all {len(projects)} project and companion-study records reviewed. Private artifacts without a safe publication basis remain withheld.</p><div class="table-scroll"><table><caption>Curated work samples</caption><thead><tr>'+''.join('<th scope="col">'+x+'</th>' for x in ['Project','Sample / public URL','Type','Skills','Original source','Safety classification','Sanitization','Pathways','Verification'])+'</tr></thead><tbody>'+''.join(table)+'</tbody></table></div><section><h2>Withheld samples</h2><ul>'+withheld+'</ul></section><details><summary>Review of all {len(projects)} projects and companion studies</summary><div class="table-scroll"><table><caption>Project-by-project publication decisions</caption><thead><tr><th scope="col">Project</th><th scope="col">Demonstrated skills</th><th scope="col">Additional sample status</th><th scope="col">Decision</th></tr></thead><tbody>'+audit+'</tbody></table></div></details></main>'+foot
    from life_revised_showcase import render as showcase
    updates[ROOT/'case-study-life-revised.html'] = showcase(head, foot, ROOT)
    old=(ROOT/'case-study-life-revised.html').read_text(encoding='utf-8')
    living=re.search(r'<div class="frame"><!-- living evidence -->.*?<!-- end living evidence --></div>',old,re.S)
    if living:
        updates[ROOT/'case-study-life-revised.html']=updates[ROOT/'case-study-life-revised.html'].replace('</main>',living[0]+'</main>').replace('</head>','<link rel="stylesheet" href="studio/intelligence.css"></head>')
    # Link each curated example from its real project. Other private artifacts stay withheld.
    for project in projects:
        if project['file'] == 'case-study-life-revised.html':
            continue
        related = [s for s in samples if project['id'] in s['projects']]
        if not related:
            continue
        page = (ROOT/project['file']).read_text(encoding='utf-8')
        items=''.join(f'<li><a href="{e(s["url"])}">{e(s["title"])}</a><p>{e(s["description"])} {e(s["limitation"])}</p></li>' for s in related)
        section='<section class="frame work-samples-in-case" id="work-samples"><h2>Work samples and demonstrations</h2><ul>'+items+'</ul><a href="lab.html?project='+project['id']+'#work-samples">Browse this project’s samples →</a></section>'
        page = re.sub(r'<section class="frame work-samples-in-case".*?</section>', '', page, flags=re.S)
        page = page.replace('</main>',section+'</main>')
        if 'studio/samples.css' not in page:
            page=page.replace('</head>','<link rel="stylesheet" href="studio/samples.css"></head>')
        updates[ROOT/project['file']]=page
    # Every new skill is clickable and linked back to a scoped project or new example.
    page=(ROOT/'skills.html').read_text(encoding='utf-8')
    all_skills=sorted({slug(v):v for v in [*[v for p in projects for v in p['skills']], *[v for s in samples for v in s['skills']+s['technologies']]]}.values())
    additions=[]
    for skill in all_skills:
        targets=[p for p in projects if any(slug(v)==slug(skill) for v in p['skills'])]
        examples=[s for s in samples if any(slug(v)==slug(skill) for v in s['skills']+s['technologies'])]
        records=[(p['file'],p['presentation']['name']+': project evidence') for p in targets]+[(s['url'],s['title']+': '+s['type'].lower()) for s in examples]
        pattern = re.compile(r'(<section id="'+re.escape(slug(skill))+r'">)(.*?)(</section>)', re.S)
        match=pattern.search(page)
        new_links=''.join(f'<li><a href="{e(url)}">{e(label)}</a></li>' for url,label in records if not match or f'href="{url}"' not in match[2])
        if match and new_links:
            content=match[2]+'<ul>'+new_links+'</ul>'
            page=page[:match.start()]+match[1]+content+match[3]+page[match.end():]
        elif not match:
            additions.append(f'<section id="{slug(skill)}"><h2>{e(skill)}</h2><p>Project implementation/review work or an explicitly identified new portfolio example. Follow the evidence for contribution, verification scope and limitations; no unaided proficiency or certification is implied.</p><ul>{new_links}</ul></section>')
    page=page.replace('</div></main>',''.join(additions)+'</div></main>')
    updates[ROOT/'skills.html']=page
    stream=io.StringIO(newline='');writer=csv.writer(stream)
    writer.writerow(['Project','Work sample','Skill demonstrated','Sample type','Original source','Publication safety','Sanitization','Public URL','Career pathways','Verification'])
    for s in samples:writer.writerow([', '.join(by[p]['presentation']['name'] for p in s['projects']),s['title'],', '.join(s['skills']),s['type'],s['source'],s['safety'],s['sanitization'],'https://brandonpython.netlify.app/'+s['url'] if not s['url'].startswith('https:') else s['url'],', '.join(s['pathways']),'See release report; original evidence distinguished from new portfolio tests.'])
    updates[ROOT/'samples/work-sample-inventory.csv']=stream.getvalue().replace('\r\n','\n')
    stale=[]
    for path,content in updates.items():
        if not path.exists() or path.read_text(encoding='utf-8')!=content:
            stale.append(path.name)
            if not check:path.write_text(content,encoding='utf-8',newline='')
    if check and stale:raise SystemExit('Stale work samples: '+', '.join(stale))
    print(f'{len(samples)} work samples, {len(review["projects"])} project reviews; '+('checked' if check else 'built'))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--check',action='store_true');render(parser.parse_args().check)
