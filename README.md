# @caidant/oxlint-config

The [Oxlint](https://oxc.rs/docs/guide/usage/linter) configuration of Caidant, with type-aware rules.

## Installation

```bash
pnpm add -D @caidant/oxlint-config oxlint
```

## Usage

In `oxlint.config.ts`:

```ts
import { defineConfig } from "oxlint";
import { next } from "@caidant/oxlint-config";

export default defineConfig({
    extends: [next],
    // Oxlint only reads this from the config of the project
    options: { typeAware: true },
});
```

And in `package.json`:

```json
{
    "scripts": {
        "lint": "oxlint --deny-warnings",
        "lint:fix": "oxlint --fix --deny-warnings"
    }
}
```

`lint:fix` fixes what can be fixed safely, like missing braces or `import type`, and reports the rest.

| Config  | For                  |
| ------- | -------------------- |
| `base`  | TypeScript           |
| `react` | React packages       |
| `next`  | Next.js applications |

Oxlint skips what is in `.gitignore`. Other files which it must not check belong into `ignorePatterns` of the
project's config, as it does not take them from `extends`.

Unused code is not reported, TypeScript does that, see [`@caidant/ts-config`](https://github.com/Caidant/ts-config).

## Release

1. Set the `version` in `package.json`, remove `(unreleased)` from its section in `CHANGELOG.md`, commit and push
2. Push the tag: `git tag -m v1.0.0 v1.0.0 && git push origin v1.0.0`

The [workflow](.github/workflows/publish.yml) checks that tag, `package.json` and changelog match, tests, publishes
to npmjs.com and creates the GitHub release.

## License

[Apache-2.0](LICENSE)
