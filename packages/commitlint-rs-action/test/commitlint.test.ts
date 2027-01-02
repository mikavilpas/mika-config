import { execFile, type ExecException } from "node:child_process"
import { promisify } from "node:util"

import type { OverrideProperties } from "type-fest"
import { expect, it } from "vitest"

const execFileAsync = promisify(execFile)
type ExecFileResult = OverrideProperties<
  Awaited<ReturnType<typeof execFileAsync>>,
  {
    // simplify and only handle strings
    stderr: string
  }
>

const successResult: ExecFileResult = { stdout: "", stderr: "" }

const lint = async (message: string): Promise<ExecFileResult> => {
  const promise = execFileAsync("commitlint", { cwd: import.meta.dirname })
  // commitlint reads the commit message from stdin
  promise.child.stdin?.end(message)
  return promise
}

const message = `ci(perf): switch from pnpm/action-setup to pnpm/setup- (#1176)

https://github.com/pnpm/setup avoids installing a bootstrap pnpm,
saving time. It's mentioned in https://github.com/pnpm/action-setup as
an alternative.

https://github.com/mikavilpas/tui-sandbox/pull/1686`

it("accepts a conventional commit", async () => {
  await expect(lint("feat: add new feature")).resolves.toEqual(successResult)
})

it("rejects a non-conventional commit", async () => {
  await expect(lint("add new feature")).rejects.toMatchObject({
    code: 1,
    stderr: "type is empty\n",
  } satisfies Partial<ExecException>)
})

it("allows valid commit messages ", async () => {
  await expect(lint(`feat: add link\n\n${"word ".repeat(60)}`), "allows a long line in the body").resolves.toEqual(
    successResult,
  )

  await expect(
    lint(`feat: add link\n\nbody text\n\nRefs: ${"word ".repeat(60)}`),
    "allows a long line in the footer",
  ).resolves.toEqual(successResult)

  await expect(lint(message), "allows a standard message").resolves.toEqual(successResult)
  await expect(lint("fixup! feat: foo"), "allows a fixup commit").resolves.toEqual(successResult)
  await expect(lint("fixup! foo"), "allows a fixup commit for a non-conventional commit").resolves.toEqual(
    successResult,
  )
})
