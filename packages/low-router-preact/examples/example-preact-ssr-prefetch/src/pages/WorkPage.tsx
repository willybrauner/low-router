import { Ref } from "preact"
import { RouteRef } from "@wbe/low-router-preact"
import { useEffect } from "preact/hooks"
import { usePageTransitions } from "../helpers/usePageTransitions"
import { addLog } from "../helpers/logs"

function WorkPage(props: { params: { id: string }; title: string; ref?: Ref<RouteRef> }) {
  const rootRef = usePageTransitions(props.ref)
  useEffect(() => addLog(`WorkPage ${props.params.id} mounted`), [])
  return <div ref={rootRef}>WorkPage {props.title}</div>
}

export default WorkPage
