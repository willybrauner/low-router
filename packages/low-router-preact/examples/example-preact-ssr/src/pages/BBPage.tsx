import { useImperativeHandle, useRef } from "preact/hooks"
import { Ref } from "preact"
import { defaultTransitions } from "~/src/helpers/defaultTransitions"
import { Link, Router, Stack, useCreateRouter, RouteRef } from "@wbe/low-router-preact"

interface IProps {
  className?: string
  title: string
  ref?: Ref<RouteRef>
}

function BBPage(props: IProps) {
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

  const subRouter = useCreateRouter({ from: "bb", id: "[bb-sub]" })

  return (
    <div className={props.className} ref={rootRef}>
      BBPage {props?.title}
      <Router router={subRouter}>
        <div>
          <Link to={{ name: "cc" }}>cc</Link>
          <Link to={{ name: "dd" }}>dd</Link>
          <Stack />
        </div>
      </Router>
    </div>
  )
}

export default BBPage
