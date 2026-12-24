"""Render approved manifest timelines, reviewed updates and flagship content. No private source input."""
from pathlib import Path
from html import escape as e
import argparse,json,re
ROOT=Path(__file__).resolve().parents[1]


def timeline(project):
    rows=[]
    labels={'problem':'Objective','challenge':'Engineering challenge','decision':'Design decision','implemented':'Implementation','verification':'Verification','limitations':'Remaining work'}
    for row in project.get('development_timeline',[]):
        rows.append('<details><summary><span>'+e(row['date'])+'</span>'+e(row['title'])+'</summary><dl>'+''.join('<dt>'+label+'</dt><dd>'+e(row[key])+'</dd>' for key,label in labels.items())+'</dl></details>')
    return '<section class="milestone-timeline" aria-label="Development timeline"><h2>Meaningful progress.<br><em>With its boundaries.</em></h2><p>Reviewed milestones, not a raw commit feed. Expand a milestone to inspect the decision and evidence.</p>'+''.join(rows)+'</section>' if rows else ''


def render(check=False):
    projects=json.loads((ROOT/'project-evidence.json').read_text(encoding='utf-8'));by={p['id']:p for p in projects};updates={}
    template=(ROOT/'case-study-omega.html').read_text(encoding='utf-8');head=template[:template.index('<main ')];footer=template[template.index('<footer '):]
    if 'studio/intelligence.css' not in head:head=head.replace('</head>','<link rel="stylesheet" href="studio/intelligence.css"></head>')
    def page(title,body):
        description=next((p.get('summary',p['presentation']['result'])[:190] for p in projects if p['title']==title),title+': an independent example with synthetic state and explicit boundaries.')
        pagehead=re.sub(r'<meta name="description" content="[^"]*"','<meta name="description" content="'+e(description,quote=True)+'"',head)
        return re.sub(r'<title>.*?</title>','<title>'+e(title)+' | Brandon Duplantier</title>',pagehead)+'<main id="main" tabindex="-1"><header class="frame page-head"><a class="crumb" href="index.html#projects">← All projects</a><p class="eyeline">Evidence / AI-assisted engineering</p><h1>'+e(title)+'</h1></header><div class="frame case-sections">'+body+'</div></main>'+footer
    omega=by['omega'];sections=json.loads((ROOT/'omega-showcase.json').read_text(encoding='utf-8'))
    modules='<div class="module-grid">'+''.join('<article class="module-card"><p class="eyeline">'+e(row['status'])+'</p><h3>'+e(row['name'])+'</h3><p>'+e(row['detail'])+'</p></article>' for row in sections['capabilities'])+'</div>'
    diagram='<div class="intelligence-diagram" aria-label="Simplified standard workflow boundaries">'+''.join('<section><h3>'+e(title)+'</h3><p>'+e(text)+'</p></section>' for title,text in [('Objective and context','Describe the goal, relevant records and permitted scope.'),('Policy and resources','Check permissions, prerequisites and resource availability before assignment.'),('Execution boundary','Choose an adapter and a dedicated workspace; preserve task identity.'),('Evidence and review','Inspect artifacts and retain a separately attributable review result.'),('Approval and release','Keep high-impact decisions and release authority behind explicit gates.'),('Records and recovery','Retain status and receipts; distinguish retry, interruption and completion.')])+'</div>'
    content=[('My contribution',omega['contribution']),('A framework with explicit boundaries',omega['summary']),('Capabilities, separately qualified',modules),('Architecture without private algorithms',diagram),('Provider integrations',sections['providers']),('Memory and context',sections['memory']),('Task and resource governance',sections['governance']),('Git and worktree discipline',sections['worktrees']),('Verification and independent review',sections['review']),('Failure recovery and checkpoints',sections['recovery']),('Research and improvement experiments',sections['research']),('What the recorded experiments establish',sections['evidence']),('Current maturity',sections['maturity']),('Try a safe example','<p><a href="sample-resource-gate.html">Inspect a synthetic permission/dependency/resource gate →</a></p><p><a href="sample-evidence-gate.html">Inspect the evidence-to-proposal publication gate →</a></p><p>These are new independent portfolio examples. No private scheduler, routing strategy, memory method or execution system is exposed.</p>'),('What remains private',sections['withheld']),('Explore the engineering fit','<p><a href="pathway-ai-automation.html">AI and automation</a> · <a href="pathway-software-engineering.html">Software engineering</a> · <a href="pathway-software-qa.html">Software QA</a> · <a href="pathway-business-operations.html">Business operations</a></p>')]
    body=''.join('<section id="section-'+str(i)+'"><h2>'+e(title)+'</h2>'+(text if text.startswith('<') else '<p>'+e(text)+'</p>')+'</section>' for i,(title,text) in enumerate(content))
    updates[ROOT/'case-study-omega.html']=page(omega['title'],body)
    pi=by['portfolio-intelligence'];texts=json.loads((ROOT/'intelligence-showcase.json').read_text(encoding='utf-8'))
    updates[ROOT/pi['file']]=page(pi['title'],''.join('<section id="section-'+str(i)+'"><h2>'+e(row['title'])+'</h2><p>'+e(row['text'])+'</p></section>' for i,row in enumerate(texts)))
    for kind,title in [('resource','Permission first. Then capacity.'),('publication','Evidence is not publication permission.')]:
        file='sample-resource-gate.html' if kind=='resource' else 'sample-evidence-gate.html'
        if kind=='resource':fields='<label>Available synthetic units <input name="available" type="number" min="0" value="10"></label><label>Requested synthetic units <input name="requested" type="number" min="0" value="6"></label><label><input type="checkbox" name="dependency" checked> Required dependency complete</label><label><input type="checkbox" name="permission"> Permission granted</label>'
        else:fields=''.join('<label><input type="checkbox" name="'+name+'"> '+label+'</label>' for name,label in [('evidence','Pinned evidence verified'),('approval','Founder approved exact public wording'),('privateRecord','Contains private/prohibited information'),('outdated','A correction invalidated the claim')])
        b='<section class="interactive-sample"><p class="eyeline">New independent example / synthetic state</p><form class="gate-form" data-intelligence="'+kind+'">'+fields+'<button type="reset">Reset example</button></form><p id="gate-result" class="gate-result" role="status">The controls need JavaScript; the explanation below remains readable.</p></section><section><h2>What this demonstrates</h2><p>Standard fail-closed decision rules. An eligibility result neither launches a worker nor publishes a page. No providers, models, databases or external actions are called.</p><h3>Source and contribution</h3><p>New December 2026 portfolio example, developed with AI assistance and reviewed through boundary tests. This is not copied from a private application.</p><p><a href="studio/intelligence-models.mjs" download>Download the independent example source</a> · <a href="case-study-omega.html">Omega</a> · <a href="case-study-portfolio-intelligence.html">Portfolio Intelligence</a></p><noscript><p>Download the source to inspect the same rules without JavaScript.</p></noscript></section>'
        updates[ROOT/file]=page(title,b).replace('</head>','<script type="module" src="studio/intelligence.js"></script></head>')
    # Always use generated base pages where applicable; all dates/timelines come from the manifest.
    for project in projects:
        path=ROOT/project['file'];html=updates.get(path,path.read_text(encoding='utf-8'))
        html=re.sub(r'<div class="frame"><!-- living evidence -->.*?<!-- end living evidence --></div>','',html,flags=re.S)
        if path in updates:
            old=path.read_text(encoding='utf-8')
            sample=re.search(r'<section class="frame work-samples-in-case".*?</section>',old,re.S)
            if sample:html=html.replace('</main>',sample[0]+'</main>')
        reviewed=project.get('last_reviewed')
        update=project.get('verified_update',{})
        addition='<p class="review-date">Last portfolio evidence review: '+e(reviewed)+'</p>' if reviewed else ''
        if update:addition+='<section><h2>Reviewed update</h2><p>'+e(update['summary'])+'</p><p>'+e(update['status'])+' · '+e(update['limitations'])+'</p><div class="skills">'+''.join('<a class="skill" href="skills.html#'+re.sub(r'[^a-z0-9]+','-',skill.lower()).strip('-')+'">'+e(skill)+'</a>' for skill in update['capabilities'])+'</div></section>'
        repo=project.get('repository_evidence')
        if repo:
            addition+='<section><h2>Repository evidence</h2><div class="module-grid">'+''.join('<article><p class="eyeline">'+e(f['label'])+'</p><h3>'+e(f['value'])+'</h3></article>' for f in repo['facts'])+'</div>'
            if repo.get('checks'):addition+='<h3 style="margin:28px 0 10px">What the tests check</h3><ul style="margin:0 0 12px 22px">'+''.join('<li>'+e(c)+'</li>' for c in repo['checks'])+'</ul><p>'+e(repo['checks_note'])+'</p>'
            if repo.get('excerpt'):addition+='<p style="margin:24px 0 12px">'+e(repo['excerpt']['caption'])+'</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%"><code>'+e(repo['excerpt']['code'])+'</code></pre>'
            addition+='<p class="review-date">'+(e(repo['source_note']) if repo.get('source_note') else 'Private checkpoint '+e(repo['checkpoint'])+', reviewed '+e(repo['reviewed'])+'.')+' '+e(repo['boundary'])+'</p></section>'
            if 'studio/samples.css' not in html:html=html.replace('</head>','<link rel="stylesheet" href="studio/samples.css"></head>')
        addition+=timeline(project)
        if addition:
            if 'studio/intelligence.css' not in html:html=html.replace('</head>','<link rel="stylesheet" href="studio/intelligence.css"></head>')
            block='<div class="frame"><!-- living evidence -->'+addition+'<!-- end living evidence --></div>'
            marker='<section class="frame work-samples-in-case"'
            html=html.replace(marker,block+marker,1) if marker in html else html.replace('</main>',block+'</main>')
        updates[path]=html
    stale=[]
    for path,content in updates.items():
        if not path.exists() or path.read_text(encoding='utf-8')!=content:
            stale.append(path.name)
            if not check:path.write_text(content,encoding='utf-8',newline='')
    if check and stale:raise SystemExit('Stale timeline pages: '+', '.join(stale))
    print('Timeline/showcase generation '+('checked' if check else 'complete'))


if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--check',action='store_true');render(parser.parse_args().check)
