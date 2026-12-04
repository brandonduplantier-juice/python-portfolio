"""Permanent public editorial gate. Authentic preserved sources are hash-bound."""
from pathlib import Path
import html,re,json,hashlib,subprocess,zipfile

ROOT=Path(__file__).resolve().parents[1]
ENCODED=re.compile(r'&(?:mdash|#0*8212|#x0*2014);|\\u(?:2014|\{2014\})|\\x[eE]2\\x80\\x94',re.I)
TEXT={'.html','.md','.txt','.json','.js','.mjs','.css','.py','.csv','.yml','.yaml','.sql','.r','.ipynb','.toml','.xml','.svg'}

def prohibited(text):
    while True:
        if chr(8212) in text or ENCODED.search(text):return True
        decoded=html.unescape(text)
        if decoded==text:return False
        text=decoded
    return chr(8212) in text or bool(ENCODED.search(text))

def extracted(path):
    if path.suffix.lower()=='.pdf':
        from pypdf import PdfReader
        reader=PdfReader(path)
        return '\n'.join([*(p.extract_text() or '' for p in reader.pages),str(reader.metadata or {})])
    if path.suffix.lower()=='.docx':
        with zipfile.ZipFile(path) as doc:return '\n'.join(doc.read(x).decode('utf-8') for x in doc.namelist() if x.endswith('.xml'))
    return path.read_text(encoding='utf-8-sig')

def audit(root=ROOT):
    policy=json.loads((root/'editorial-policy.json').read_text(encoding='utf-8'))
    preserved=policy['preserved_sources'];problems=[];checked=0;exceptions=[]
    names=subprocess.check_output(['git','-C',str(root),'ls-files','--cached','--others','--exclude-standard'],text=True).splitlines()
    for name in names:
        p=root/name
        if not p.is_file() or p.suffix.lower() not in TEXT|{'.pdf','.docx'}:continue
        if name in preserved:
            if hashlib.sha256(p.read_bytes().replace(b'\r\n',b'\n')).hexdigest()!=preserved[name]['sha256']:problems.append(name+': preserved source changed')
            exceptions.append(name);continue
        checked+=1
        try:
            if prohibited(extracted(p)):problems.append(name+': prohibited punctuation')
        except Exception as error:problems.append(name+': extraction failed ('+type(error).__name__+')')
    if problems:raise ValueError('\n'.join(problems))
    return {'checked_files':checked,'preserved_sources':exceptions,'status':'passed'}

if __name__=='__main__':
    result=audit();print(json.dumps({'status':result['status'],'checked_files':result['checked_files'],'preserved_source_count':len(result['preserved_sources'])}))
