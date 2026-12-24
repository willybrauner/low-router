import HomePage from "~/src/pages/HomePage"
import WorkPage from "~/src/pages/WorkPage"
import { Route } from "@wbe/low-router"

const TABS = {
  infos: "the infos of the work",
  credits: "the credits of the work",
}

export const routes = [
  {
    path: "/",
    name: "home",
    action: () => HomePage,
  },
  {
    path: "/work/:id",
    name: "work",
    action: () => WorkPage,
    // called once by query, not when only the hash changes
    getStaticProps: async ({ query }) => ({
      data: {
        text: TABS[query.tab] ?? TABS.infos,
        requestedBy: import.meta.env.SSR ? "server" : "client",
        requestedAt: new Date().toLocaleTimeString("en-GB"),
      },
    }),
  },
] as const satisfies Route[]
