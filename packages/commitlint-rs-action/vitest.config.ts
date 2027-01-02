import { execFileSync } from "node:child_process"
import { delimiter } from "node:path"

import { defineConfig } from "vitest/config"

const miseBinPaths = execFileSync("mise", ["bin-paths"], { cwd: import.meta.dirname, encoding: "utf8" })
  .trim()
  .split("\n")

export default defineConfig({
  test: {
    env: {
      // Give the tests access to the tools in ./mise.toml. They must come
      // first, because pnpm puts node_modules/.bin in the PATH, and it can
      // contain another tool with the same name.
      PATH: [...miseBinPaths, process.env["PATH"]].join(delimiter),
    },
  },
})
