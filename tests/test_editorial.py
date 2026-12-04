import sys,unittest,tempfile,json,subprocess,hashlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from editorial import prohibited,extracted,audit

class EditorialTests(unittest.TestCase):
 def test_unicode_entities_nested_entities_and_code_escapes_are_rejected(self):
  values=[chr(8212),'&'+'mdash;','&'+'#8212;','&'+'#x2014;','&'+'amp;mdash;',chr(92)+'u2014',chr(92)+'u{2014}',chr(92)+'xe2'+chr(92)+'x80'+chr(92)+'x94']
  for value in values:self.assertTrue(prohibited('before '+value+' after'),repr(value))
  for value in ['A - B','A: B','A, B','A. B']:self.assertFalse(prohibited(value))
 def test_preserved_source_hash_cannot_be_silently_changed(self):
  with tempfile.TemporaryDirectory() as tmp:
   r=Path(tmp);subprocess.run(['git','init',tmp],capture_output=True,check=True);p=r/'source.csv';p.write_text('original'+chr(8212),encoding='utf-8');(r/'editorial-policy.json').write_text(json.dumps({'preserved_sources':{'source.csv':{'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}}}));self.assertEqual(audit(r)['status'],'passed');p.write_text('changed',encoding='utf-8')
   with self.assertRaises(ValueError):audit(r)
 def test_pdf_text_and_metadata_are_inspected(self):
  from pypdf import PdfWriter
  with tempfile.TemporaryDirectory() as tmp:
   p=Path(tmp)/'file.pdf';writer=PdfWriter();writer.add_blank_page(width=612,height=792);writer.add_metadata({'/Title':'Title'+chr(8212)+'subtitle'});writer.write(p);self.assertTrue(prohibited(extracted(p)))

 def test_authored_files_block_publication_for_each_encoding(self):
  with tempfile.TemporaryDirectory() as tmp:
   root=Path(tmp);subprocess.run(['git','init',tmp],capture_output=True,check=True)
   (root/'editorial-policy.json').write_text(json.dumps({'preserved_sources':{}}))
   for value in [chr(8212),'&'+'mdash;','&'+'#8212;','&'+'#x2014;','&'+('amp;'*8)+'mdash;']:
    (root/'index.html').write_text('<h1>Before '+value+' after</h1>',encoding='utf-8')
    with self.assertRaises(ValueError):audit(root)
