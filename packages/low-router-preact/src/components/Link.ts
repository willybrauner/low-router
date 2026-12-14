import {
  AnchorHTMLAttributes,
  MutableRefObject,
  PropsWithChildren,
  useMemo,
  forwardRef,
  ReactElement,
  createElement,
} from "../preact-deps"

import { normalizePath, RouteParams } from "@wbe/low-router"
import { useRouter } from "../hooks/useRouter"
import { joinPaths } from "../helpers/joinPaths"
import { ROUTERS } from "./Router"
import { addLocaleToUrl } from "../helpers/addLocaleToUrl"
import { composeUrlByRouteName } from "../core/composeUrlByRouteName"
import { isServer } from "@wbe/utils"
import { prefetch } from "../core/prefetch"

// exclude href because it collides with "to"
type TAnchorWithoutHref = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">

export interface ILinkProps extends PropsWithChildren<TAnchorWithoutHref> {
  to: string | { name: string; params?: RouteParams }
  // prefetch the route code & static props on pointer enter & focus (default true)
  prefetch?: boolean
  onClick?: () => void
  className?: string
  children
}
function Link(props: ILinkProps, ref: MutableRefObject<any>): ReactElement {
  const { router, history, staticLocation, currentContext, i18n } = useRouter()

  const url = useMemo(() => {
    return typeof props.to === "string"
      ? normalizePath(joinPaths([ROUTERS.base, addLocaleToUrl(props.to)]))
      : composeUrlByRouteName(props.to.name, {
          code: i18n?.currentLocale?.code,
          ...props.to.params,
        })
  }, [props.to, router])

  const click = (e: Event) => {
    e.preventDefault()
    props.onClick?.()
    history?.push(url)
  }

  const prefetchUrl = (): void => {
    if (props.prefetch !== false) prefetch(props.to)
  }

  const isActive = useMemo(() => {
    const location = isServer() ? staticLocation : currentContext?.pathname
    return location === url || location === normalizePath(url)
  }, [staticLocation, currentContext, url])

  return createElement(
    "a",
    {
      ...props,
      to: undefined,
      prefetch: undefined,
      className: joinPaths(["Link", props.className, isActive && "active"], " "),
      onClick: click,
      // pointerenter is also dispatched on touch, before the click
      onPointerEnter: (e: PointerEvent) => {
        props.onPointerEnter?.(e as any)
        prefetchUrl()
      },
      onFocus: (e: FocusEvent) => {
        props.onFocus?.(e as any)
        prefetchUrl()
      },
      href: url,
      ref: ref,
    },
    props.children,
  )
}

const ForwardLink = forwardRef(Link)
export { ForwardLink as Link }
