import { Link, Stack, useRouter } from "@wbe/low-router-preact"

const work = (id: string) => ({ name: "work", params: { id } })

const LINKS = [
  { to: { name: "home" }, label: "home" },
  { to: work("id-1"), label: "work id-1" },
  { to: { ...work("id-1"), query: { tab: "credits" } }, label: "work id-1, query" },
  { to: { ...work("id-1"), hash: "notes" }, label: "work id-1, hash" },
  {
    to: { ...work("id-1"), query: { tab: "credits" }, hash: "images" },
    label: "work id-1, query & hash",
  },
  { to: work("id-2"), label: "work id-2" },
]

function App() {
  const { currentContext, counter } = useRouter()

  return (
    <div>
      <div className="Menu">
        {LINKS.map(({ to, label }) => (
          <Link key={label} to={to}>
            {label}
          </Link>
        ))}
        <p>
          A new query or hash updates the page, without transition.
          <br />A new param (id-1, id-2) is a new page, with a transition.
        </p>
        <pre>
          {`useRouter()\npathname  ${currentContext?.pathname}\ncounter   ${counter} (pages opened)`}
        </pre>
      </div>
      <Stack className="Stack" />
    </div>
  )
}

export default App
