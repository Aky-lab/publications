"""Refresh the Markdown index after editing papers.json. No network access."""
from pathlib import Path
import json
from datetime import datetime
import re
root=Path(__file__).parent
papers=json.loads((root/'papers.json').read_text(encoding='utf8'))
assert len(set(p['title'] for p in papers))==len(papers)
assert len({p['hexagon'] for p in papers if 'hexagon' in p})==sum('hexagon' in p for p in papers)
topics=list(dict.fromkeys(p['topic'] for p in papers))
for p in papers:
    assert p['title'] and p['abstract'] and p['topic']
    datetime.fromisoformat(p['date'].replace('Z','+00:00'))
    if 'hexagon' in p: assert re.fullmatch(r'\d{4}\.\d{5}',p['hexagon'])
    if 'aixiv' in p: assert p['aixiv'].startswith(('https://aixiv.online/abs/', 'https://aixiv.science/abs/'))
    assert p.get('hexagon') or p.get('file')
    assert all(x not in str(p).lower() for x in ['file://','/users/',chr(92)+'users'+chr(92),'.codex','@users.noreply'])
site='https://aky-lab.github.io/publications/'
lines=['![Akram Younso · Research papers](banner.svg)','',
       f'**{len(papers)} papers · {len(topics)} topics** &nbsp; / &nbsp; [Browse, search and sort the collection ↗]({site})','',
       'Mathematical research directed by [Akram Younso](https://orcid.org/0009-0006-1344-0197). Open a paper in the interactive catalogue for its abstract, paper files, verification materials and available releases.','',
       ' · '.join('['+t+']('+site+'?topic='+t.replace('&','%26').replace(' ','+')+')' for t in topics),'',
       '## Catalogue','',
       'Ordered by editorial significance. The dates show first publication on Hexagon or, for GitHub manuscripts, the first commit of the linked file. Revisions keep their original dates.','',
       '| Rank | Paper | Topic | Released | Links |','|---:|:---|:---|:---|:---|']
for i,p in enumerate(papers,1):
    links=[]
    if 'repo' in p:
        repo='https://github.com/Aky-lab/'+p['repo']
        links.append('[GitHub]('+repo+')')
        if 'release' in p:links.append('[Release]('+repo+'/releases/tag/'+p['release']+')')
    if 'hexagon' in p:
        id=p['hexagon']+'v'+str(p['version'])
        url='https://hexagonmath.org/abs/'+id
        links.insert(0,'[PDF](https://hexagonmath.org/pdf/'+id+')')
    else:url=repo+'/blob/'+p.get('release','main')+'/'+p['file']
    if 'aixiv' in p:links.append('[aiXiv]('+p['aixiv']+')')
    lines.append(f"| {i} | [{p['title']}]({url}) | {p['topic']} | {p['date'][:10]} | "+' · '.join(links)+' |')
lines+=['',"""## Research and verification

AI agents developed mathematical arguments and prepared manuscripts under Akram Younso’s direction. See each paper’s provenance and scope. Lean files can cover individual lemmas, finite computations or a complete result. Check the linked repository for the precise claim. Preprint publication does not establish peer review.

## Research support

I welcome support from AI research laboratories for model access and computing time to continue this work, test constructions and extend formal verification. [Contact Akram Younso](mailto:AkramYounso@protonmail.com) · [ORCID](https://orcid.org/0009-0006-1344-0197)

## Maintaining the list

Edit [papers.json](papers.json) in descending order of significance. Its array order is the ranking. Keep UTC timestamps, verify public links and use an existing topic or add a colour in catalog.js. Run `python build.py` to validate the records and refresh this index. GitHub Pages serves the static files directly. The search, filters and ranking run in the browser.

Bibliographic records and abstracts come from [Hexagon](https://hexagonmath.org/api/v1/works?author=Younso&limit=100) and the linked manuscripts. The individual works retain their respective licenses. Mathematical notation uses [KaTeX](vendor/KaTeX-LICENSE.txt).
"""]
(root/'README.md').write_text('\n'.join(lines),encoding='utf8')

