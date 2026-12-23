import { useImperativeHandle, useRef } from "preact/hooks"
import { Ref } from "preact"
import { defaultTransitions } from "~/src/helpers/defaultTransitions"
import { Link, Router, Stack, useCreateRouter, RouteRef } from "@wbe/low-router-preact"

interface IProps {
  className?: string
  ref?: Ref<RouteRef>
}

function BarPage(props: IProps) {
  const rootRef = useRef(null)

  useImperativeHandle(
    props.ref,
    () => ({
      playIn: () => defaultTransitions(rootRef.current).playIn(),
      playOut: () => defaultTransitions(rootRef.current).playOut(),
      root: rootRef.current,
    }),
    [],
  )

  const subRouter = useCreateRouter({ from: "bar", id: "[bar-sub]" })

  return (
    <div className={props.className} ref={rootRef}>
      BarPage
      <Router router={subRouter}>
        <div>
          <Link to={{ name: "aa" }}>aa</Link>
          <Link to={{ name: "bb" }}>bb</Link>
          <Stack />
        </div>
      </Router>
    </div>
  )
}

export default BarPage
