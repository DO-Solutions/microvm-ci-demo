#!/usr/bin/env bash
# Runs when the MicroVM boots. The workflow passes these environment variables:
#   REPO_URL      e.g. https://github.com/your-name/microvm-ci-demo
#   RUNNER_TOKEN  a short-lived runner registration token
#   RUNNER_NAME   a unique name, e.g. microvm-123456789
#   RUNNER_LABELS e.g. microvm,run-123456789
set -euo pipefail

# 1. Start the Docker engine. This needs the MicroVM's privileged mode.
sudo dockerd > /tmp/dockerd.log 2>&1 &
until docker info > /dev/null 2>&1; do sleep 1; done
echo "Docker is ready"

# 2. Register this MicroVM as a self-hosted runner for the repository.
./config.sh --unattended --replace \
  --url "$REPO_URL" \
  --token "$RUNNER_TOKEN" \
  --name "$RUNNER_NAME" \
  --labels "$RUNNER_LABELS"

# 3. Wait for jobs. This keeps running until the MicroVM is deleted.
exec ./run.sh
