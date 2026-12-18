#!/usr/bin/env node

import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { extractFile, listPackage } from '@electron/asar'

const root = process.argv[2] ?? 'dist'
const queue = [root]
let verified = 0

for (const directory of queue) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      queue.push(path)
    } else if (entry.isFile() && entry.name === 'app.asar') {
      verifyApp(path)
      verified += 1
    }
  }
}

if (verified === 0) {
  throw new Error(`No app.asar found under ${root}`)
}
console.log(
  `Verified ${verified} app.asar package(s) have no telemetry or diagnostics upload transport.`
)

function verifyApp(path) {
  const entries = listPackage(path).map((entry) => entry.replace(/^[/\\]+/, ''))
  const mainEntries = entries.filter((entry) =>
    /^out[/\\](main|preload|renderer)[/\\].*\.js$/.test(entry)
  )
  if (!mainEntries.some((entry) => /^out[/\\]main[/\\]/.test(entry))) {
    throw new Error(`No main JavaScript found in ${path}`)
  }
  for (const entry of mainEntries) {
    const text = extractFile(path, entry).toString('utf8')
    if (
      /us\.i\.posthog\.com|orca\.dev\/diagnostics\/token|posthog-node|@opentelemetry\/sdk-/.test(
        text
      )
    ) {
      throw new Error(`Unexpected telemetry transport in ${path}:${entry}`)
    }
  }
}
