import { Ref } from "preact"
import { useImperativeHandle, useRef } from "preact/hooks"
import { RouteRef } from "@wbe/low-router-preact"

/**
 * Fade the page in & out, to see when the Stack runs a transition
 */
export const usePageFade = (ref: Ref<RouteRef>) => {
  const rootRef = useRef<HTMLDivElement>(null)

  const fade = async (from: number, to: number): Promise<void> => {
    await rootRef.current.animate({ opacity: [from, to] }, 500).finished
  }

  useImperativeHandle(
    ref,
    () => ({
      playIn: () => fade(0, 1),
      playOut: () => fade(1, 0),
      root: rootRef.current,
    }),
    [],
  )

  return rootRef
}
