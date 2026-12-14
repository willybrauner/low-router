import { ForwardedRef, forwardRef } from "preact/compat"
import { useEffect } from "preact/hooks"
import { PageRef, usePageTransitions } from "../helpers/usePageTransitions"
import { addLog } from "../helpers/logs"

function AboutPage(props: { title: string }, ref: ForwardedRef<PageRef>) {
  const rootRef = usePageTransitions(ref)
  useEffect(() => addLog("AboutPage mounted"), [])
  return <div ref={rootRef}>AboutPage {props.title}</div>
}

export default forwardRef(AboutPage)
