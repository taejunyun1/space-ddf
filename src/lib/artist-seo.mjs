const site = 'https://spaceddf.xyz'
export const artistPath = name => `/archive/artists/${encodeURIComponent(name.normalize('NFC'))}`
export function artistSeo(artist) {
  const path = artistPath(artist.name)
  const description = `${artist.name} 작가의 스페이스 디디에프 참여 전시 ${artist.exhibitions.length}건. ${artist.exhibitions.slice(0, 2).map(show => show.title).join(', ')}. 전시 기록과 공개된 공식 링크를 확인하세요.`
  return { path, title: `${artist.name} — 작가·전시 아카이브 | Space DDF`, description,
    structuredData: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', '@id': `${site}${path}#webpage`, url: `${site}${path}`, name: `${artist.name} 작가 아카이브`, description, inLanguage: 'ko-KR', mainEntity: { '@id': `${site}${path}#person` } },
      { '@type': 'Person', '@id': `${site}${path}#person`, name: artist.name, url: `${site}${path}`, sameAs: [artist.website, artist.instagram, artist.profile].filter(Boolean) },
      { '@type': 'ItemList', name: `${artist.name} 참여 전시`, itemListElement: artist.exhibitions.map((show, i) => ({ '@type': 'ListItem', position: i + 1, name: show.title, url: `${site}/shows/${show.slug}` })) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Space DDF', item: `${site}/` },
        { '@type': 'ListItem', position: 2, name: '작가 아카이브', item: `${site}/archive` },
        { '@type': 'ListItem', position: 3, name: artist.name, item: `${site}${path}` },
      ] },
    ] },
  }
}
