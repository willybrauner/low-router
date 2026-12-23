import { describe, expect, it, vi } from "vitest"
import { LowRouter } from "../src"

describe.concurrent("resolveSync", () => {
  it("should return the action function return", () => {
      const mock = vi.fn()
      const routes = [
        {
          path: "/foo",
          action: (context) => {
            mock(context)
            return "hello sync response"
          },
        },
      ]
      const router = new LowRouter(routes)
      const { response, context } = router.resolveSync("/foo")
      expect(response).toEqual("hello sync response")
      expect(mock).toHaveBeenCalledTimes(1)

      router.resolveSync("/foo")
      expect(mock).toHaveBeenCalledTimes(2)

      router.resolveSync("/foo")
      expect(mock).toHaveBeenCalledTimes(3)
  })

  it("should return the action sync function return", () => {
      const mock = vi.fn()
      const routes = [
        {
          path: "/foo",
          action: (context) => {
            mock(context)
            return "hello " + context.pathname
          },
        },
        {
          path: "/bar",
        },
      ]
      const router = new LowRouter(routes)
      const { response } = router.resolveSync("/foo")
      expect(response).toBe("hello /foo")
      expect(mock).toHaveBeenCalledTimes(1)
    })


  it("should return an error if the route doesn't match", () => {
      const mock = vi.fn()
      const routes = [
        {
          path: "/foo",
          action: () => {
            mock()
            return "hello"
          },
        },
        { path: "bar" },
      ]
      const router = new LowRouter(routes)
      const { response, context } = router.resolveSync("/nope")
      expect(mock).not.toHaveBeenCalled()
      expect(response).toBe(undefined)
      expect(context).toBe(undefined)
  })

  it("should call onError and skip onResolve if the route doesn't match", () => {
    const onError = vi.fn()
    const onResolve = vi.fn()
    const router = new LowRouter([{ path: "/foo" }], { onError, onResolve })
    router.resolveSync("/nope")
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledWith({ pathname: "/nope", input: "/nope" })
    expect(onResolve).not.toHaveBeenCalled()
  })

  it("should call onError if the route name doesn't exist", () => {
    const onError = vi.fn()
    const router = new LowRouter([{ path: "/foo", name: "foo" }], { onError })
    const input = { name: "nope", params: {} }
    const { response, context } = router.resolveSync(input)
    expect(response).toBe(undefined)
    expect(context).toBe(undefined)
    expect(onError).toHaveBeenCalledWith({ pathname: undefined, input })
  })

  it("should exec onResolve handler option", () => {
      const routes = [
        {
          path: "/foo",
          action: () => "action response!",
        },
      ]

      const router = new LowRouter(routes, {
        onResolve: ({ response, context }) => {
          expect(context.pathname).toEqual("/foo")
          expect(context.base).toEqual("/")
          expect(context.params).toEqual({})
          expect(context.route.path).toEqual("/foo")
          expect(response).toBe("action response!")
        },
      })
      const { response } = router.resolveSync("/foo")
      expect(response).toBe("action response!")
  })

  it("should resolve child route", () => {
      const routes = [
        {
          path: "/",
          name: "a",
          action: () => "/ resolve",
          children: [
            {
              path: "/b",
              name: "bbb",
              action: (ctx) => `${ctx.route.name} resolve`,
            },
          ],
        },
        {
          path: "/c",
          name: "c",
          action: () => "/c resolve",
          children: [
            {
              path: "/d",
              name: "d",
              action: (ctx) => "/d resolve",
            },
          ],
        },
      ]

      const router = new LowRouter(routes)
      const { response } = router.resolveSync("/b")
      expect(response).toBe("bbb resolve")
  })
})


