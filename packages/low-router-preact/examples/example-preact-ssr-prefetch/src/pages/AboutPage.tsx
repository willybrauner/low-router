import { Ref } from "preact"
import { RouteRef } from "@wbe/low-router-preact"
import { useEffect } from "preact/hooks"
import { usePageTransitions } from "../helpers/usePageTransitions"
import { addLog } from "../helpers/logs"

function AboutPage(props: { title: string; ref?: Ref<RouteRef> }) {
  const rootRef = usePageTransitions(props.ref)
  useEffect(() => addLog("AboutPage mounted"), [])
  return <div ref={rootRef}>AboutPage {props.title}</div>
}

export default AboutPage
