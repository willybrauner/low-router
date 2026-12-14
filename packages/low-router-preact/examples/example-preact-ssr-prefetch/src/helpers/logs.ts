import { useEffect, useState } from "preact/hooks"

// Client side event logs, displayed by the Logs component
let LINES: string[] = []
let LAST_TIME: number | null = null
const LISTENERS = new Set<(lines: string[]) => void>()

const dispatch = (): void => LISTENERS.forEach((listener) => listener(LINES))

/**
 * Add a line, with the time elapsed since the previous one
 */
export const addLog = (message: string): void => {
  if (import.meta.env.SSR) return
  const now = performance.now()
  const elapsed = LAST_TIME === null ? 0 : Math.round(now - LAST_TIME)
  LAST_TIME = now
  LINES = [...LINES, `+${elapsed}ms`.padEnd(9) + message]
  dispatch()
}

export const clearLogs = (): void => {
  LINES = []
  LAST_TIME = null
  dispatch()
}

export const useLogs = (): string[] => {
  const [lines, setLines] = useState<string[]>(LINES)
  useEffect(() => {
    LISTENERS.add(setLines)
    // lines added before the subscription, by the effects of child components
    setLines(LINES)
    return () => LISTENERS.delete(setLines)
  }, [])
  return lines
}
