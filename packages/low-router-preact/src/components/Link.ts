import {
  AnchorHTMLAttributes,
  MutableRefObject,
  PropsWithChildren,
  useMemo,
  forwardRef,
  ReactElement,
  createElement,
} from "../preact-deps"
import { ComponentChildren } from "preact"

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
  children: ComponentChildren
}

/**
 * Active if on the same path, and the same query & hash if the link has some.
 * URL encodes both: the location given by the browser is encoded, the link may not be
 *
 * ex
 * isActiveUrl("/work", "/work?page=2#top")  // true
 * isActiveUrl("/work?page=2", "/work")      // false
 * isActiveUrl("/café", "/caf%C3%A9")        // true
 */
const isActiveUrl = (url: string, location: string): boolean => {
  if (!url || !location) return false
  // "a" is a fake host: without it, URL takes the first path segment as the host
  const link = new URL(`http://a${url}`)
  const current = new URL(`http://a${location}`)
  return (
    normalizePath(link.pathname) === normalizePath(current.pathname) &&
    (!link.search || link.search === current.search) &&
    (!link.hash || link.hash === current.hash)
  )
}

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
    return isActiveUrl(url, isServer() ? staticLocation : currentContext?.pathname)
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
