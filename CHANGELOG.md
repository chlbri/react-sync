<details>
<summary>

## **[0.1.1] - 25/03/2026** => _18:36_

</summary>

- Refactor `.husky/pre-commit`: replace `pnpm run ci` with `git add .` placeholder
- Add `.husky/commit-msg` hook: skip CI tests when `_NO_CI` is detected in commit
  message
- Add `.vscode/settings.json` and `.vscode/tasks.json` workspace configuration

</details>

<br/>

<details>
<summary>

## **[0.1.0] - 25/03/2026** => _17:34_

</summary>

- Migrate build tooling from `rollup`/`tsup` to `rolldown`
- Add `oxfmt` and `oxlint` for formatting and linting
- Reorganize tests directory from `tests/` to `__tests__/`
- Add GitHub Actions workflows: CI, publish-beta, publish-canary, upgrade
- Add Copilot instructions and commit message editor configuration
- Add GitHub skills: `analyze-branches`, `update-docs`
- Add `pnpm-workspace.yaml` and update `pnpm-lock.yaml`
- Update `tsconfig.json` to support TypeScript 6.x (`moduleResolution: Bundler`,
  `isolatedModules`, etc.)
- Update `package.json`: new scripts, `size-limit`, engines `>=24`, peer/dev
  dependencies refresh
- Fix `src/hook.ts` and `src/index.ts` for updated import paths
- <u>Test coverage **_100%_**</u>

</details>

<br/>
