import { useImperativeHandle, useRef } from "preact/hooks"
import { Ref } from "preact"
import { defaultTransitions } from "~/src/helpers/defaultTransitions"
import { Link, Router, Stack, useCreateRouter, RouteRef } from "@wbe/low-router-preact"

interface IProps {
  className?: string
  title: string
  ref?: Ref<RouteRef>
}

function HomePage(props: IProps) {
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

  const subRouter = useCreateRouter({ from: "home", id: "[home-sub]" })

  return (
    <div className={props.className} ref={rootRef}>
      HomePage {props.title}
      <Router router={subRouter}>
        <div>
          <Link to={{ name: "home-sub-a" }}>home-sub-a</Link>
          <Link to={{ name: "home-sub-b" }}>home-sub-b</Link>
          <br />
          <Stack />
        </div>
      </Router>
    </div>
  )
}

export default HomePage
