"""Refresh DataCamp records and WebP assets from the local certificate archive."""
import argparse
import json
import re
import subprocess
import tempfile
import unicodedata
from datetime import datetime
from pathlib import Path
from pypdf import PdfReader

parser = argparse.ArgumentParser()
parser.add_argument('directory', type=Path)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
target = root / 'src/data/certifications.ts'
source = target.read_text()
header, payload = source.split('export const certifications: Certification[] = ', 1)
records = json.loads(payload.strip().rstrip(';'))
existing = {r['title']: r for r in records if r['provider'] == 'DataCamp'}
existing_ids = {r['id']: r for r in records if r['provider'] == 'DataCamp'}
metadata_path = args.directory.parent / 'datacamp.json'
metadata = {item['file']: item for item in json.loads(metadata_path.read_text())}
translations = {
    'Profesional en Alfabetización de datos': 'Data Literacy Professional',
    'Fundamentos de GitHub Copilot (GH-300)': 'GitHub Copilot Fundamentals (GH-300)',
    'Fundamentos de IA': 'AI Fundamentals Track',
    'Ingeniero asociado de IA para desarrolladores': 'Associate AI Engineer for Developers',
    'Fundamentos de programación en Python': 'Python Programming Fundamentals',
}
updated = []
seen = set()
for pdf in sorted(args.directory.glob('*.pdf')):
    if pdf.stem in {
        'Shifta - Licencia ChatGPT', 'Shifta - ChatGPT License',
    }:
        continue
    text = '\n'.join(page.extract_text() for page in PdfReader(pdf).pages)
    credential = text.splitlines()[0]
    if credential in seen:
        continue
    seen.add(credential)
    match = re.search(r'([A-Z]{3} \d{2}, \d{4})', text)
    if match:
        date = datetime.strptime(match[1], '%b %d, %Y')
    else:
        match = re.search(r'Certified on ([A-Za-z]+ \d{1,2}, \d{4})', text)
        if not match:
            raise ValueError(f'Missing date: {pdf}')
        date = datetime.strptime(match[1], '%B %d, %Y')
    old = existing.get(pdf.stem)
    slug = re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', pdf.stem).encode('ascii', 'ignore').decode().lower()).strip('-')
    old = old or existing_ids.get(f'datacamp-{slug}')
    identifier = old['id'] if old else f'datacamp-{slug}'
    title = old['title'] if old else translations.get(pdf.stem, pdf.stem)
    category = 'development' if 'Python' in title else 'data' if any(x in title for x in ['Data', 'Statistics', 'Analytical']) else 'ai'
    record = dict(old or {}, id=identifier, title=title, provider='DataCamp', category=category,
                  topic='software-engineering' if category != 'ai' else 'ai-llm',
                  date=date.strftime('%Y-%m-%d'), year=date.year, sortDate=date.strftime('%Y-%m-%d'),
                  verificationUrl=old['verificationUrl'] if old else '',
                  thumbnail=f'/certifications/thumbnails/{identifier}.webp', image=f'/certifications/full/{identifier}.webp')
    if old:
        record.update(category=old['category'], topic=old['topic'])
    details = metadata[pdf.name]
    record.update(verificationUrl=details['verificationUrl'], credentialType=details['type'])
    if '/statement-of-accomplishment/' in details['verificationUrl']:
        record['downloadUrl'] = details['verificationUrl'] + '?raw=1'
    with tempfile.TemporaryDirectory() as tmp:
        prefix = str(Path(tmp) / 'certificate')
        subprocess.run(['pdftoppm', '-f', '1', '-singlefile', '-scale-to', '1800', '-png', str(pdf), prefix], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
        for key, width, quality in [('thumbnail', '360', '72'), ('image', '1600', '84')]:
            output = root / 'public' / record[key].lstrip('/')
            subprocess.run(['cwebp', '-quiet', '-q', quality, '-resize', width, '0', prefix+'.png', '-o', str(output)], check=True)
    updated.append(record)
records = [r for r in records if r['provider'] != 'DataCamp'] + updated
records.sort(key=lambda r: r['sortDate'], reverse=True)
target.write_text(header + 'export const certifications: Certification[] = ' + json.dumps(records, ensure_ascii=False, indent=2) + '\n')
print(f'DataCamp: {len(updated)}; total: {len(records)}')
