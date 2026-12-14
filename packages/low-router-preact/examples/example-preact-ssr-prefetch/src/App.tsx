import { Link, Stack, StackTransitionsParams } from "@wbe/low-router-preact"
import { addLog, clearLogs, useLogs } from "./helpers/logs"

const LINKS = [
  { to: { name: "home" }, label: "home" },
  { to: { name: "about" }, label: "about" },
  { to: { name: "work", params: { id: "1" } }, label: "work 1" },
  { to: { name: "work", params: { id: "2" } }, label: "work 2" },
  { to: { name: "work", params: { id: "3" } }, label: "work 3 (prefetch=false)", prefetch: false },
]

function App() {
  const logs = useLogs()

  const custom = async ({ prev, current, unmountPrev }: StackTransitionsParams) => {
    if (current?.root) current.root.style.opacity = "0"
    prev?.playOut?.().then(unmountPrev)
    await current?.playIn?.()
  }

  return (
    <div>
      <p class={"paragraph"}>
        Hover a link: the code of its page (600ms) & its getStaticProps (1000ms) load before the
        click. "work 3" has prefetch=false.
      </p>
      <div>
        {LINKS.map(({ to, label, prefetch }) => (
          <Link
            key={label}
            to={to}
            prefetch={prefetch}
            onPointerEnter={() => addLog(`pointerenter "${label}"`)}
            onClick={() => addLog(`click "${label}"`)}
          >
            {label}
          </Link>
        ))}
      </div>
      <Stack className="Stack" transitions={custom} clampRoutesRender={false} />
      <div className="Logs">
        <button onClick={clearLogs}>clear logs</button>
        <pre>{logs.join("\n")}</pre>
      </div>
    </div>
  )
}

export default App
