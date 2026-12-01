# GitHub Actions on DigitalOcean MicroVMs

A small TypeScript todo app with a CI/CD pipeline. Every build job runs on its own short-lived [DigitalOcean MicroVM](https://docs.digitalocean.com/products/microvms/), and the app is deployed to [App Platform](https://docs.digitalocean.com/products/app-platform/).

```
start-runner  ->  test  ->  build  ->  deploy  ->  stop-runner
(GitHub VM)       (MicroVM)  (MicroVM)  (MicroVM)  (GitHub VM)
```

1. **start-runner**: a tiny job on a GitHub-hosted runner creates a MicroVM. The MicroVM starts Docker and registers itself as a self-hosted runner, with a label unique to this workflow run.
2. **test**: lint, type-check and run the tests (Vitest).
3. **build**: build the Docker image, start it and check `/healthz`. On `main`, push it to DigitalOcean Container Registry.
4. **deploy** (`main` only): deploy the new image to App Platform.
5. **stop-runner**: always runs, deletes the MicroVM and removes the runner from the repository.

Each workflow run gets a clean VM, nothing is shared with other runs, and you only pay while it is running.

## What's in the repo

| Path | What it is |
|---|---|
| `src/`, `public/`, `test/` | The todo app (Express) and its tests |
| `Dockerfile` | Builds the app image |
| `.do/app.yaml` | The App Platform app spec |
| `runner/` | The MicroVM runner image: GitHub's official runner image plus a start script |
| `.github/workflows/ci.yml` | The CI/CD pipeline |
| `.github/workflows/runner-image.yml` | Builds and pushes the runner image |

## Setup

1. **Make sure Docker-in-Docker is enabled for your team.** The runner starts its own Docker engine, which needs MicroVMs to run in privileged mode.
2. **Create a container registry** in your DigitalOcean team, if you don't have one. The workflow adds two repositories to it: `todo-app` and `gha-runner`.
3. **Create a DigitalOcean API token** with access to MicroVMs, Container Registry and App Platform.
4. **Create a GitHub fine-grained personal access token** for this repository only, with **Administration: read and write**. The workflow uses it to register and remove the self-hosted runner.
5. In the repository settings, add:
   - Secret `DIGITALOCEAN_ACCESS_TOKEN`: the DigitalOcean token
   - Secret `RUNNER_PAT`: the GitHub token
   - Variable `DOCR_REGISTRY`: your registry name
6. **Build the runner image once**: Actions, then *Build runner image*, then *Run workflow*.
7. Push to `main` (or open a pull request) and watch the *CI/CD* workflow.

The first deploy creates the App Platform app. Later deploys update it.

## Run the app locally

```bash
npm install
npm test
npm run build && npm start      # http://localhost:8080
```

Or with Docker:

```bash
docker build -t todo-app .
docker run -p 8080:8080 todo-app
```

## Good to know

- MicroVMs run in the MKC1 region. The app itself can run in any App Platform region (`ams` here).
- MicroVMs pause after an idle timeout. The runner sets it to 1 hour at creation, longer than this pipeline takes.
- Pull requests from forks don't get repository secrets, so they can't start a runner. That's a good thing: self-hosted runners should not run untrusted code from forks.
- For many repositories or high volumes, replace the start/stop jobs with a small service that listens for GitHub's `workflow_job` webhook and creates one MicroVM per job.
