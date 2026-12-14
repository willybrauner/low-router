import "./index.scss"
import { hydrate } from "preact"
import { createBrowserHistory, LowRouter } from "@wbe/low-router"
import { InitialStaticProps, Router } from "@wbe/low-router-preact"
import App from "./App"
import { routes } from "./routes"

hydrate(
  <Router
    router={new LowRouter(routes)}
    history={createBrowserHistory()}
    initialStaticProps={window.__INITIAL_STATIC_PROPS__}
  >
    <App />
  </Router>,
  document.getElementById("root")!,
)

declare global {
  interface Window {
    __INITIAL_STATIC_PROPS__: InitialStaticProps
  }
}
