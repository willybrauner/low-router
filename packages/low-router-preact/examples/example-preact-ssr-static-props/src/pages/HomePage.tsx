import { useImperativeHandle, useRef } from "preact/hooks"
import { Ref } from "preact"
import { RouteRef } from "@wbe/low-router-preact"

interface IProps {
  className?: string
  title: string
  content: string
  ref?: Ref<RouteRef>
}

function HomePage(props: IProps) {
  const rootRef = useRef(null)

  useImperativeHandle(
    props.ref,
    () => ({
      playIn: () => Promise.resolve(),
      playOut: () => Promise.resolve(),
      root: rootRef.current,
    }),
    [],
  )

  return (
    <div className={props.className} ref={rootRef}>
      HomePage {props.title}
      <div>{props.content}</div>
    </div>
  )
}

export default HomePage
