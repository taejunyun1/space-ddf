import { parseCreditRecord } from './credit-links.js'

// Source records remain available to the private editor and exports.
export const excludedContentSlugs = new Set(['kahye', 'dokkaebi', 'meme', 'seungwan', 'open-portfolio-2025', 'peer-up-2023', 'peer-up-2024'])
export function isPublicContent(item) {
  return Boolean(item) && !excludedContentSlugs.has(item.slug) && !(item.credits || []).some(record => {
    const credit = parseCreditRecord(record)
    return credit.label === 'Curating' && credit.value.normalize('NFC').includes('최하얀')
  })
}
