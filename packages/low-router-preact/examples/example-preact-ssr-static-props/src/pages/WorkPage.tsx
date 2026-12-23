import { useImperativeHandle, useRef } from "preact/hooks"
import { Ref } from "preact"
import { RouteRef } from "@wbe/low-router-preact"

interface IProps {
  className?: string
  params: { id: string }
  data: { title: string }
  ref?: Ref<RouteRef>
}

function WorkPage(props: IProps) {
  const rootRef = useRef<HTMLDivElement>(null)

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
      WorkPage {props.params.id} {props.data?.title}
    </div>
  )
}

export default WorkPage
