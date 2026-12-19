#!/usr/bin/env python3
"""Refresh independently cached public HAL, DBLP and ORCID metadata.

Manual records and the historic Scholar snapshot are never modified. Failed,
empty, malformed or unexpectedly shrinking responses preserve the last cache.
"""
import argparse
import datetime as dt
import json
import os
from pathlib import Path
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'src/content/catalog.json'
ORCID = '0009-0002-3218-2614'
HEADERS = {'User-Agent': 'AcademicPortfolio/1.0 (mailto:julien.soule@irit.fr)', 'Accept': 'application/json, application/xml;q=0.9'}


def fetch(url, expected):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=30) as response:
        content_type = response.headers.get('Content-Type', '')
        if response.status != 200 or expected not in content_type:
            raise ValueError(f'Unexpected HTTP {response.status} or content type {content_type}')
        return response.read(10_000_001)


def clean_text(value):
    if isinstance(value, list):
        return str(value[0]).strip() if value else ''
    return str(value or '').strip()


def year(value):
    try:
        number = int(value)
        return number if 1800 <= number <= 2100 else 0
    except (ValueError, TypeError):
        return 0


def record(source, identifier, title, authors='', venue='', publication_year=0, url='', doi=''):
    if not identifier or not title:
        raise ValueError(f'{source}: record without identifier or title')
    return {'id': f'{source}:{identifier}', 'title': title, 'authors': authors,
            'venue': venue, 'year': year(publication_year), 'url': url, 'doi': doi,
            'type': '', 'status': '', 'source': source, 'source_ids': [], 'review_required': True}


def fetch_hal():
    rows, start = [], 0
    while True:
        query = urllib.parse.urlencode({'q':'authIdHal_i:1623409', 'wt':'json', 'rows':100, 'start':start,
            'fl':'halId_s,title_s,authFullName_s,producedDateY_i,publicationDateY_i,journalTitle_s,conferenceTitle_s,doiId_s,uri_s,docType_s'})
        page = json.loads(fetch('https://api.archives-ouvertes.fr/search/?'+query, 'json'))['response']
        docs, count = page['docs'], page['numFound']
        for doc in docs:
            rows.append(record('hal',clean_text(doc.get('halId_s')),clean_text(doc.get('title_s')),
                ', '.join(doc.get('authFullName_s',[])),clean_text(doc.get('journalTitle_s') or doc.get('conferenceTitle_s')),
                doc.get('publicationDateY_i') or doc.get('producedDateY_i'),clean_text(doc.get('uri_s')),clean_text(doc.get('doiId_s'))))
        start += len(docs)
        if start >= count: break
        if not docs or start > 10000: raise ValueError('HAL returned an incomplete paginated response')
    return rows


def fetch_orcid():
    data = json.loads(fetch(f'https://pub.orcid.org/v3.0/{ORCID}/works','json'))
    rows=[]
    for group in data['group']:
        summaries = group.get('work-summary',[])
        if not summaries: continue
        item=summaries[0]
        identifiers=item.get('external-ids',{}).get('external-id',[])
        doi=next((x.get('external-id-value','') for x in identifiers if x.get('external-id-type','').lower()=='doi' and x.get('external-id-relationship','self')=='self'),'')
        code=item.get('put-code')
        rows.append(record('orcid',str(code or ''),clean_text((item.get('title') or {}).get('title',{}).get('value')),
            '',clean_text((item.get('journal-title') or {}).get('value')),
            ((item.get('publication-date') or {}).get('year') or {}).get('value'),
            (item.get('url') or {}).get('value') or f'https://orcid.org/{ORCID}/work/{code}',doi))
    return rows


def fetch_dblp():
    root = ET.fromstring(fetch('https://dblp.org/pid/367/9947.xml','xml'))
    if root.tag != 'dblpperson': raise ValueError('Unexpected DBLP response')
    rows=[]
    for wrapper in root.findall('r'):
        if len(wrapper)==0: continue
        work=wrapper[0]
        def text_node(name):
            node=work.find(name)
            return ''.join(node.itertext()).strip() if node is not None else ''
        authors=', '.join(''.join(n.itertext()).strip() for n in work.findall('author'))
        doi=''
        for ee in work.findall('ee'):
            link=''.join(ee.itertext()).strip()
            if link.startswith('https://doi.org/'): doi=link[len('https://doi.org/'):];break
        rows.append(record('dblp',work.get('key',''),text_node('title').rstrip('.'),authors,text_node('journal') or text_node('booktitle'),text_node('year'),text_node('ee') or text_node('url'),doi))
    return rows


def update_cache(cache, name, fetcher, now):
    rows = fetcher()
    if not rows: raise ValueError(f'{name}: empty result; previous cache retained')
    if len({x['id'] for x in rows}) != len(rows): raise ValueError(f'{name}: repeated IDs')
    rows.sort(key=lambda x:x['id'])
    previous=cache.setdefault('sources',{}).get(name,{})
    old=previous.get('publications',[])
    if len(rows) < len(old): raise ValueError(f'{name}: suspicious reduction {len(old)} → {len(rows)}; previous cache retained')
    if rows != old:
        cache['sources'][name]={'updated_at':now,'publications':rows}
        return True
    return False


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='fetch and validate without writing')
    args=parser.parse_args()
    cache=json.loads(OUTPUT.read_text(encoding='utf-8')) if OUTPUT.exists() else {'sources':{}}
    now=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
    changed=False; failures=[]
    for name,fn in [('hal',fetch_hal),('dblp',fetch_dblp),('orcid',fetch_orcid)]:
        try:
            changed=update_cache(cache,name,fn,now) or changed
            print(f'{name}: OK ({len(cache["sources"][name]["publications"])} records)')
        except (ValueError, KeyError, TypeError, OSError, urllib.error.URLError, ET.ParseError) as exc:
            failures.append(name); print(f'{name}: {exc}',file=sys.stderr)
    if changed and not args.check:
        temporary=OUTPUT.with_suffix('.tmp')
        temporary.write_text(json.dumps(cache,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        temporary.replace(OUTPUT)
    if failures:
        message='Sources requiring attention: '+', '.join(failures)+'; previous snapshots retained.'
        print(message,file=sys.stderr)
        if os.environ.get('GITHUB_ACTIONS') == 'true': print('::warning::'+message)
        if os.environ.get('GITHUB_STEP_SUMMARY'):
            with open(os.environ['GITHUB_STEP_SUMMARY'],'a',encoding='utf-8') as summary: summary.write('### Bibliographic sources\n\n'+message+'\n')
    return 1 if len(failures)==3 else 0

if __name__ == '__main__': sys.exit(main())
