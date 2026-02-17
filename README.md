# AI Experts Assignment (JS/TS)

This assignment evaluates your ability to:

- set up a small JavaScript/TypeScript project to run reliably (locally + in Docker),
- pin dependencies for reproducible installs,
- write focused tests to reproduce a bug,
- implement a minimal, reviewable fix.

---

## Running Tests Locally

**Prerequisites:** Node.js 18+ and npm installed.

```bash
# 1. Install dependencies
npm install

# 2. Run the test suite
npm test
```

---

## Running Tests with Docker

**Prerequisites:** Docker installed and running.

```bash
# 1. Build the Docker image
docker build -t ai-software-engineer-assignment-ts .

# 2. Run the tests inside the container
docker run --rm ai-software-engineer-assignment-ts
```

The container installs dependencies from `package.json` and runs `npm test` by default.

---

## What was done

### 1) Dockerfile
A `Dockerfile` is included in the root. It uses a clean `node:22-alpine` base image, installs dependencies via `npm install`, and runs the test suite via `CMD ["npm", "test"]`.

### 2) Pinned dependencies
All dependencies in `package.json` use exact `x.y.z` versions (no `^` or `~`). No lockfiles are committed.

### 3) Bug fix
A bug was identified and fixed in `src/httpClient.ts`. See [`EXPLANATION.md`](./EXPLANATION.md) for full details.

### 4) Tests
The test suite in `tests/httpClient.test.ts` includes a test that reproduces the bug (fails on the original code, passes after the fix), plus additional meaningful coverage.