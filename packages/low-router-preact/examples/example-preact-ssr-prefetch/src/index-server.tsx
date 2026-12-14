import { LowRouter, normalizePath } from "@wbe/low-router"
import { getStaticPropsFromUrl, Router } from "@wbe/low-router-preact"
import App from "./App"
import { routes } from "./routes"

export async function render(url: string) {
  const staticLocation = normalizePath(url)
  const router = new LowRouter(routes)
  const initialStaticProps = await getStaticPropsFromUrl(staticLocation, router)

  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>prefetch</title>
      </head>
      <body>
        <div id="root">
          <Router
            router={router}
            staticLocation={staticLocation}
            initialStaticProps={initialStaticProps}
          >
            <App />
          </Router>
        </div>
        <script type="module" src="/src/index-client.tsx" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.__INITIAL_STATIC_PROPS__=${JSON.stringify(initialStaticProps)}`,
          }}
        />
      </body>
    </html>
  )
}
