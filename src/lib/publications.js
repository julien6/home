// A publication is merged only by a DOI or an explicit source identifier.
// Similar titles can represent distinct conference presentations, so they are not merged.
// "Family, I." (including hyphenated initials) is a single inverted name.
export function multipleAuthors(authors) {
  const value = String(authors || '').trim();
  if (/^[^,;]+,\s*(?:\p{Lu}\.?[-\s]*){1,4}$/u.test(value)) return false;
  return /[,;&]|\s(?:and|et)\s/i.test(value);
}
function doiKey(value) {
  const cleaned = String(value || '').trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//, '').replace(/^doi:\s*/, '');
  return cleaned ? `doi:${cleaned}` : '';
}
function keys(paper) {
  return [doiKey(paper.doi), ...(paper.source_ids || []), paper.source === 'manual' ? '' : paper.id].filter(Boolean);
}
function scholarRecord(paper) {
  const match = String(paper.url || '').match(/citation_for_view=[^:&]+:([^&#]+)/);
  return { ...paper, id: match ? `scholar:${decodeURIComponent(match[1])}` : `scholar:${paper.title}`, doi: paper.doi || '', review_required: true };
}
export function mergePublications(manual, catalog, scholar) {
  const result = manual.map(paper => ({ ...paper }));
  const imports = [
    ...(scholar?.publications || []).map(scholarRecord),
    ...Object.values(catalog?.sources || {}).flatMap(source => source.publications || []),
  ];
  for (const paper of imports) {
    const incoming = keys(paper);
    const existing = result.find(item => keys(item).some(key => incoming.includes(key)));
    if (!existing && !paper.review_required) result.push({ ...paper });
    else if (existing && existing.source !== 'manual') {
      // Preserve source identifiers when the same DOI appears in multiple imports.
      existing.source_ids = [...new Set([...(existing.source_ids || []), paper.id, ...(paper.source_ids || [])].filter(Boolean))];
    }
  }
  return result;
}
