import { ForwardedRef, forwardRef } from "preact/compat"
import { useEffect } from "preact/hooks"
import { PageRef, usePageTransitions } from "../helpers/usePageTransitions"
import { addLog } from "../helpers/logs"

function HomePage(props: { title: string }, ref: ForwardedRef<PageRef>) {
  const rootRef = usePageTransitions(ref)
  useEffect(() => addLog("HomePage mounted"), [])
  return <div ref={rootRef}>HomePage {props.title}</div>
}

export default forwardRef(HomePage)
