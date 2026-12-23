import { useImperativeHandle, useRef } from "preact/hooks"
import { Ref } from "preact"
import { defaultTransitions } from "~/src/helpers/defaultTransitions"
import { useRouter, RouteRef } from "@wbe/low-router-preact"

interface IProps {
  className?: string
  params: { id: string }
  ref?: Ref<RouteRef>
}

function WorkPage(props: IProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const { i18n } = useRouter()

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
      {i18n.currentLocale.code === "en" ? "work" : "projet"} {props.params?.id}
    </div>
  )
}

export default WorkPage
