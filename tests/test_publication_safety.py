import sys,unittest,tempfile,json,hashlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from publication_safety import validate

class PublicationSafety(unittest.TestCase):
 def test_review_is_exact_and_new_or_modified_assets_fail_closed(self):
  with tempfile.TemporaryDirectory() as tmp:
   r=Path(tmp);p=r/'index.html';p.write_text('safe');registry={'approved_files':{'index.html':{'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}}};(r/'asset-approval-registry.json').write_text(json.dumps(registry));self.assertEqual(validate([p],r),1)
   p.write_text('changed')
   with self.assertRaises(ValueError):validate([p],r)
   p.write_text('safe');q=r/'private.html';q.write_text('PORTFOLIO_PRIVATE_CANARY_7D2B')
   with self.assertRaises(ValueError):validate([p,q],r)
 def test_private_runtime_and_secret_canaries_are_refused_even_if_hash_registered(self):
  for name,blob in [('evidence.sqlite3',b'SQLite format 3\x00PRIVATE'),('page.html',b'PORTFOLIO_PRIVATE_CANARY_7D2B'),('script.js',b'C:/Users/test/AppData/Local/PortfolioIntelligence/private')]:
   with self.subTest(name=name),tempfile.TemporaryDirectory() as tmp:
    r=Path(tmp);p=r/name;p.write_bytes(blob);(r/'asset-approval-registry.json').write_text(json.dumps({'approved_files':{name:{'sha256':hashlib.sha256(blob).hexdigest()}}}))
    with self.assertRaises(ValueError):validate([p],r)
