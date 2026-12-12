import sys
import json
from pathlib import Path
sys.path.insert(0, str(Path('.cache/python').resolve()))
import pypdfium2 as pdfium
from pypdf import PdfReader
results = []
for path in sorted(Path('public/downloads').glob('*.pdf')):
    reader = PdfReader(path)
    pdf = pdfium.PdfDocument(path)
    fonts = {str(font.get_object().get('/BaseFont')) for page in reader.pages for font in page['/Resources'].get('/Font', {}).values()}
    unexpected = [name for name in fonts if 'NotoSerifSC' not in name]
    assert not unexpected, f'{path.name}: unexpected embedded fonts: {unexpected}'
    results.append({'file': str(path), 'pages': len(reader.pages), 'font_family': 'Noto Serif SC (SIL OFL)', 'font_subsets': len(fonts), 'unexpected_fonts': unexpected})
    print(f'{path.name}: {len(reader.pages)} pages; text lengths: {[len(page.extract_text()) for page in reader.pages]}')
    for i in range(len(pdf)):
        page = pdf[i]
        bitmap = page.render(scale=1)
        bitmap.to_pil().save(Path('shots/pdfs') / f'{path.stem}-{i+1}.png')
Path('shots/pdf-verification.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
