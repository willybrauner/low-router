import {
  AnchorHTMLAttributes,
  MutableRefObject,
  PropsWithChildren,
  useMemo,
  forwardRef,
  ReactElement,
  createElement,
} from "../preact-deps"

import { normalizePath, PathnameOrObject } from "@wbe/low-router"
import { useRouter } from "../hooks/useRouter"
import { joinPaths } from "../helpers/joinPaths"
import { composeUrl } from "../core/composeUrl"
import { isServer } from "@wbe/utils"
import { prefetch } from "../core/prefetch"

// exclude href because it collides with "to"
type TAnchorWithoutHref = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">

export interface ILinkProps extends PropsWithChildren<TAnchorWithoutHref> {
  to: PathnameOrObject
  // prefetch the route code & static props on pointer enter & focus (default true)
  prefetch?: boolean
  onClick?: () => void
  className?: string
  children
}

// the location given by the browser is encoded, the url of a link may not be
const encodeUrl = (url: string): string => url && new URL(`http://a${url}`).href

function Link(props: ILinkProps, ref: MutableRefObject<any>): ReactElement {
  const { router, history, staticLocation, currentContext, i18n } = useRouter()

  const url = useMemo(() => composeUrl(props.to, i18n), [props.to, router])

  const click = (e: Event) => {
    e.preventDefault()
    props.onClick?.()
    history?.push(url)
  }

  const prefetchUrl = (): void => {
    if (props.prefetch !== false) prefetch(props.to)
  }

  const isActive = useMemo(() => {
    const location = encodeUrl(isServer() ? staticLocation : currentContext?.pathname)
    return location === encodeUrl(url) || location === encodeUrl(normalizePath(url))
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
