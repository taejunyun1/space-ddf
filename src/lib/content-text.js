export function splitContentParagraphs(value) {
  const values = Array.isArray(value) ? value : [value]

  return values
    .flatMap(item => String(item ?? '')
      .replace(/\r\n?/g, '\n')
      .split(/\n[\t ]*\n+/)
      .flatMap(unwrapHardWrappedBlock),
    )
    .map(item => item.trim())
    .filter(Boolean)
}

function unwrapHardWrappedBlock(block) {
  const result = block.split('\n').reduce((state, rawLine) => {
    const line = rawLine.trim()
    if (!line) return state
    if (!state.current) return { ...state, current: line, previousRawLine: rawLine }

    const previousEndedWithSpace = /[\t ]$/.test(state.previousRawLine)
    const hangulWordWasSplit = !previousEndedWithSpace
      && /\p{Script=Hangul}$/u.test(state.current)
      && /^\p{Script=Hangul}/u.test(line)
    const languageSectionChanged = /\p{Script=Hangul}/u.test(state.current)
      && /^(?:[A-Za-z]|\d{4}[\t ]+[A-Za-z])/u.test(line)
    if (languageSectionChanged || (!previousEndedWithSpace && !hangulWordWasSplit)) {
      return {
        paragraphs: [...state.paragraphs, state.current],
        current: line,
        previousRawLine: rawLine,
      }
    }

    return {
      ...state,
      current: `${state.current}${hangulWordWasSplit ? '' : ' '}${line}`,
      previousRawLine: rawLine,
    }
  }, { paragraphs: [], current: '', previousRawLine: '' })

  return result.current ? [...result.paragraphs, result.current] : result.paragraphs
}
