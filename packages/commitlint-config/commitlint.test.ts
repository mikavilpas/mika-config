import lintMessage from "@commitlint/lint"
import loadConfig from "@commitlint/load"
import type { LintOutcome } from "@commitlint/types"
import { expect, it } from "vitest"

const configFile = new URL("commitlint.config.ts", import.meta.url).pathname
const config = await loadConfig({}, { file: configFile })

const lint = async (message: string): Promise<LintOutcome> =>
  lintMessage(message, config.rules, {
    parserOpts: config.parserPreset?.parserOpts ?? {},
    plugins: config.plugins,
    ignores: config.ignores,
    defaultIgnores: config.defaultIgnores,
  })

it("accepts a conventional commit", async () => {
  const r = await lint("feat: add new feature")
  expect(r.errors).toEqual([])
})

it("rejects a non-conventional commit", async () => {
  const r = await lint("add new feature")
  expect(r.errors).toHaveLength(2)
  expect(r.errors).toMatchInlineSnapshot(`
    [
      {
        "level": 2,
        "message": "subject may not be empty",
        "name": "subject-empty",
        "valid": false,
      },
      {
        "level": 2,
        "message": "type may not be empty",
        "name": "type-empty",
        "valid": false,
      },
    ]
  `)
})

it("allows a long line in the body (rule disabled)", async () => {
  const r = await lint(`feat: add link\n\n${"word ".repeat(60)}`)
  expect(r.errors).toEqual([])
})

it("allows a long line in the footer (rule disabled)", async () => {
  const r = await lint(`feat: add link\n\nbody text\n\nRefs: ${"word ".repeat(60)}`)
  expect(r.errors).toEqual([])
})
