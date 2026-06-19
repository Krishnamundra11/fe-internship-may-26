interface HighlightTextProps {
  text: string
  query: string
  className?: string
  highlightClassName?: string
}

/**
 * Renders `text` with all occurrences of `query` wrapped in a highlighted span.
 * Case-insensitive. Falls back to plain text when query is empty.
 */
export function HighlightText({
  text,
  query,
  className,
  highlightClassName = 'bg-indigo-500/30 text-indigo-200 rounded px-0.5',
}: HighlightTextProps) {
  const trimmed = query.trim()

  if (!trimmed) {
    return <span className={className}>{text}</span>
  }

  // Build a regex that matches the query string (case-insensitive)
  // and escape any regex special characters in the user's input.
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`(${escaped})`, 'gi')
  const parts = text.split(regex)

  return (
    <span className={className}>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className={highlightClassName}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  )
}