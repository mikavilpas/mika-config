import config from "@mikavilpas/knip-config"

config.workspaces = {
  ".": {
    ignoreDependencies: [
      // used locally for development, cannot be detected by knip
      "@changesets/cli",
    ],
  },
  "packages/commitlint-rs-action": {
    // installed on the system, not with pnpm
    ignoreBinaries: ["mise"],
  },
}

export default config
