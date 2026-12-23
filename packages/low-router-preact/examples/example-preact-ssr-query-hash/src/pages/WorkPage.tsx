import { Ref } from "preact"
import { useEffect, useState } from "preact/hooks"
import { RouteRef } from "@wbe/low-router-preact"
import { usePageFade } from "~/src/helpers/usePageFade"

interface IProps {
  params: { id: string }
  query: { tab?: string }
  hash: string | null
  data: { text: string; requestedBy: string; requestedAt: string }
  ref?: Ref<RouteRef>
}

const SECTIONS = ["images", "notes"]

// one more each time the page is mounted
let MOUNT_COUNT = 0

function WorkPage({ params, query, hash, data, ref }: IProps) {
  const rootRef = usePageFade(ref)

  const [mountId, setMountId] = useState(0)
  useEffect(() => setMountId(++MOUNT_COUNT), [])

  // the page stays mounted, it scrolls when it gets a new hash
  useEffect(() => {
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" })
  }, [hash])

  const infos = {
    "params.id": params.id,
    "query.tab": query.tab ?? "none",
    hash: hash ?? "none",
    data: data.text,
    requested: `by the ${data.requestedBy} at ${data.requestedAt}, once by query`,
    mount: `n°${mountId}, the same until a new param`,
  }

  return (
    <div ref={rootRef}>
      <div className="Infos">
        WorkPage
        <pre>
          {Object.entries(infos)
            .map(([name, value]) => `${name.padEnd(10)}${value}`)
            .join("\n")}
        </pre>
        <input placeholder="write here, then change the query" />
      </div>
      {SECTIONS.map((id) => (
        <section key={id} id={id}>
          #{id}
        </section>
      ))}
    </div>
  )
}

export default WorkPage
