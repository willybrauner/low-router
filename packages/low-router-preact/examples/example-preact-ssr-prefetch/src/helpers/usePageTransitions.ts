import { Interpol } from "@wbe/interpol"
import { ForwardedRef } from "preact/compat"
import { useImperativeHandle, useRef } from "preact/hooks"
import { StackTransitionsParams } from "@wbe/low-router-preact"

export type PageRef = Pick<StackTransitionsParams["current"], "playIn" | "playOut" | "root">

// Fade the opacity of an element from its current value
const fade = (el: HTMLElement, from: number, to: number): Promise<void> =>
  new Interpol({
    paused: true,
    duration: 500,
    opacity: [parseFloat(el.style.opacity || `${from}`), to],
    onUpdate: ({ opacity }) => {
      el.style.opacity = `${opacity}`
    },
  }).play()

/**
 * Page playIn & playOut used by the Stack, returns the ref of the page root
 */
export const usePageTransitions = (ref: ForwardedRef<PageRef>) => {
  const rootRef = useRef<HTMLDivElement>(null)
  useImperativeHandle(
    ref,
    () => ({
      playIn: () => fade(rootRef.current!, 0, 1),
      playOut: () => fade(rootRef.current!, 1, 0),
      root: rootRef.current!,
    }),
    [],
  )
  return rootRef
}
