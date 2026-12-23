import { useImperativeHandle, useRef } from "preact/hooks"
import { Ref } from "preact"
import { RouteRef } from "@wbe/low-router-preact"
import { defaultTransitions } from "~/src/helpers/defaultTransitions"

interface IProps {
  className?: string
  title: string
  ref?: Ref<RouteRef>
}

function CCPage(props: IProps) {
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

  return (
    <div className={props.className} ref={rootRef}>
      CCPage {props?.title}
    </div>
  )
}

export default CCPage
