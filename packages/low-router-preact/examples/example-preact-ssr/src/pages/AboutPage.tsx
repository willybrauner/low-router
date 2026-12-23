import { useImperativeHandle, useRef } from "preact/hooks"
import { Ref } from "preact"
import { defaultTransitions } from "~/src/helpers/defaultTransitions"
import { Link, Router, Stack, useCreateRouter, RouteRef } from "@wbe/low-router-preact"

interface IProps {
  className?: string
  title: string
  ref?: Ref<RouteRef>
}

function AboutPage(props: IProps) {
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

  const subRouter = useCreateRouter({ from: "about", id: "[about-sub]" })

  return (
    <div className={props.className} ref={rootRef}>
      AboutPage {props?.title}
      <Router router={subRouter}>
        <div>
          <Link to={{ name: "foo" }}>foo</Link>
          <Link to={{ name: "bar" }}>bar</Link>
          <Stack />
        </div>
      </Router>
    </div>
  )
}

export default AboutPage
