"""Fail-closed exact-byte publication inventory. Review updates explicitly, never in CI."""
from pathlib import Path
import hashlib,json,re,subprocess

ROOT=Path(__file__).resolve().parents[1]
SENSITIVE_NAMES={'evidence.sqlite3','projects.json','dashboard.html','scheduled-reconciliation.xml','scheduled-capture.xml'}

def public_bytes(path):
    blob=path.read_bytes()
    return blob.replace(b'\r\n',b'\n') if path.suffix in {'.html','.js','.mjs','.css','.json','.csv','.py','.txt','.svg'} else blob

def validate(files,root=ROOT):
    registry=json.loads((root/'asset-approval-registry.json').read_text(encoding='utf-8'))
    approved=registry['approved_files']
    actual={p.relative_to(root).as_posix():p for p in files}
    if set(actual)!=set(approved):raise ValueError('Publication inventory changed; exact asset review required')
    for name,p in actual.items():
        if p.is_symlink() or p.resolve()!=p.absolute():raise ValueError('Linked asset refused')
        blob=public_bytes(p)
        git_blob=hashlib.sha1(b'blob '+str(len(blob)).encode()+b'\0'+blob).hexdigest()
        if git_blob in registry.get('restricted_blob_sha1',[]):raise ValueError('Restricted source asset refused')
        if hashlib.sha256(blob).hexdigest()!=approved[name]['sha256']:raise ValueError('Asset changed after review: '+name)
        if p.name in SENSITIVE_NAMES or blob.startswith(b'SQLite format 3'):raise ValueError('Private runtime data refused')
        if re.search(rb'(?i)(-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{30,}|PORTFOLIO_PRIVATE_CANARY_7D2B)',blob):raise ValueError('Sensitive marker refused')
        if p.suffix in {'.html','.js','.mjs','.json','.css','.txt','.py'} and re.search(rb'(?i)(AppData[\\/]Local[\\/]PortfolioIntelligence|pi-audit-josie-mae|look-studio-qa[\\/]|evidence\.sqlite3)',blob):raise ValueError('Private runtime reference refused')
    return len(actual)

def validate_git(root=ROOT):
    tracked=subprocess.check_output(['git','-C',str(root),'ls-files','--cached','--others','--exclude-standard'],text=True).splitlines()
    for name in tracked:
        p=Path(name)
        if p.name in SENSITIVE_NAMES or p.suffix in {'.sqlite','.sqlite3','.db','.pem','.key'} or any(x.lower() in {'agent-drafts','private-ledger','pi-audit-josie-mae-site','pi-audit-josie-mae-dashboard'} for x in p.parts):raise ValueError('Private material in Git candidate: '+name)
        if p.name.startswith('.env') and p.name!='.env.example':raise ValueError('Environment file refused')
    return len(tracked)

if __name__=='__main__':print('Git publication boundary checked:',validate_git(),'candidate files')
