import { ForwardedRef, forwardRef } from "preact/compat"
import { useEffect } from "preact/hooks"
import { PageRef, usePageTransitions } from "../helpers/usePageTransitions"
import { addLog } from "../helpers/logs"

function WorkPage(props: { params: { id: string }; title: string }, ref: ForwardedRef<PageRef>) {
  const rootRef = usePageTransitions(ref)
  useEffect(() => addLog(`WorkPage ${props.params.id} mounted`), [])
  return <div ref={rootRef}>WorkPage {props.title}</div>
}

export default forwardRef(WorkPage)
