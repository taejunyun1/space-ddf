export function splitContentParagraphs(value) {
  const values = Array.isArray(value) ? value : [value]

  return values
    .flatMap(item => String(item ?? '').split(/\n+/))
    .map(item => item.trim())
    .filter(Boolean)
}
