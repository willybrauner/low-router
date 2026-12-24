import { Ref } from "preact"
import { RouteRef } from "@wbe/low-router-preact"
import { usePageFade } from "~/src/helpers/usePageFade"

function HomePage(props: { ref?: Ref<RouteRef> }) {
  const rootRef = usePageFade(props.ref)
  return <div ref={rootRef}>HomePage</div>
}

export default HomePage
