"use client"

import * as React from "react"
import createCache from "@emotion/cache"
import { CacheProvider } from "@emotion/react"
import { useServerInsertedHTML } from "next/navigation"

/**
 * App Router emotion cache. Without this, MUI/emotion injects styles only on the
 * client and the SSR markup (which contains inline <style> tags) mismatches the
 * hydrated tree, producing "Hydration failed because the server rendered HTML
 * didn't match the client".
 */
export default function EmotionCacheProvider({ children }: { children: React.ReactNode }) {
  const [registry] = React.useState(() => {
    const cache = createCache({ key: "mui", prepend: true })
        // compat mode makes emotion store the generated rules on `cache.inserted` instead of
        // rendering an inline <style> during SSR. Without it, Global/CssBaseline emits a style tag
        // the client never renders, which is what triggers the hydration mismatch.
        cache.compat = true

    const prevInsert = cache.insert
    let insertedNames: string[] = []

    cache.insert = (...args) => {
      const serialized = args[1]
      if (cache.inserted[serialized.name] === undefined) {
        insertedNames.push(serialized.name)
      }
      return prevInsert(...args)
    }

    const flush = () => {
      const names = insertedNames
      insertedNames = []
      return names
    }

    return { cache, flush }
  })

  useServerInsertedHTML(() => {
    const names = registry.flush()
    if (names.length === 0) {
      return null
    }

    let styles = ""
    for (const name of names) {
      const style = registry.cache.inserted[name]
      if (typeof style === "string") {
        styles += style
      }
    }

    return (
      <style
        key={registry.cache.key}
        data-emotion={`${registry.cache.key} ${names.join(" ")}`}
        dangerouslySetInnerHTML={{ __html: styles }}
      />
    )
  })

  return <CacheProvider value={registry.cache}>{children}</CacheProvider>
}