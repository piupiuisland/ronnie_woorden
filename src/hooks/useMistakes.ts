import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { getMistakeIds, setMistake } from '@/db/database'
import type { Vocabulary } from '@/types/vocabulary'

/**
 * Words marked as wrong. Marks are saved and stay until the word is unmarked.
 * `reviewMistakes()` narrows the deck to the words marked right now (a snapshot, so unmarking a
 * card during the run doesn't make it jump away); `reset()` goes back to the full deck.
 */
export function useMistakes(items: Vocabulary[] | undefined) {
  const markedIds = useLiveQuery(() => getMistakeIds(), [])
  const marked = useMemo(() => new Set(markedIds ?? []), [markedIds])
  const [onlyIds, setOnlyIds] = useState<ReadonlySet<string> | null>(null)

  const deck = useMemo(
    () => (items && onlyIds ? items.filter((item) => onlyIds.has(item.id)) : items),
    [items, onlyIds],
  )
  const mistakeCount = deck?.filter((item) => marked.has(item.id)).length ?? 0

  const toggle = (id: string) => void setMistake(id, !marked.has(id))

  /** Review the marked words of `from` (default: the current deck). */
  const reviewMistakes = (from: Vocabulary[] | undefined = deck) =>
    setOnlyIds(new Set((from ?? []).filter((item) => marked.has(item.id)).map((item) => item.id)))

  const reset = () => setOnlyIds(null)

  return {
    deck,
    isMarked: (id: string) => marked.has(id),
    toggle,
    mistakeCount,
    reviewingMistakes: onlyIds !== null,
    reviewMistakes,
    reset,
  }
}
