import { createServer as createHttpServer } from "node:http"
import { createServer } from "vite"
import { renderToStringAsync } from "preact-render-to-string"

const PORT = 5188

const vite = await createServer({
  appType: "custom",
  server: { middlewareMode: true, hmr: { port: 24688 } },
})

// vite serves the client scripts & HMR, then the page is rendered
createHttpServer((req, res) =>
  vite.middlewares(req, res, async () => {
    // pages only, not the browser requests like /favicon.ico
    if (!req.headers.accept?.includes("text/html")) return res.writeHead(404).end()
    try {
      const { render } = await vite.ssrLoadModule("/src/index-server.tsx")
      const html = await renderToStringAsync(await render(req.url!))
      res.setHeader("Content-Type", "text/html; charset=utf-8")
      res.end("<!DOCTYPE html>" + html)
    } catch (e) {
      vite.ssrFixStacktrace(e as Error)
      console.error(e)
      res.statusCode = 500
      res.end()
    }
  }),
).listen(PORT, () => console.log(`http://localhost:${PORT}`))
