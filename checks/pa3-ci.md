# PA3 local and GitHub checks

Use Node 24 and run the commands in order from the repository root.

```sh
npm --prefix client ci
npm --prefix client run format:check
npm --prefix client run lint
npm --prefix client test
npm --prefix client run build
```

The format gate checks source indentation, trailing whitespace and the final newline. The lint gate checks Node module syntax, JSON and browser import boundaries. Vite checks JSX in the production build. The test gate runs the mock's HTTP integration tests. These commands need no additional development packages and do not replace the browser or lecturer checks.

The [GitHub Actions workflow](../.github/workflows/clubflow-checks.yml) runs the same four gates on a fresh checkout after installing the locked dependencies. For PA5, retain observed runs and relevant fix commits as work continues.
