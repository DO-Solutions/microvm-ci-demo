#!/usr/bin/env bash
# Runs when the MicroVM boots. The workflow passes these environment variables:
#   REPO_URL      e.g. https://github.com/your-name/microvm-ci-demo
#   RUNNER_TOKEN  a short-lived runner registration token
#   MICROVM_NAME  a unique name, e.g. microvm-123456789
#   RUN_LABEL     a label unique to the workflow run, e.g. run-123456789
set -euo pipefail

# 1. Start the Docker engine. This needs the MicroVM's privileged mode.
sudo dockerd > /tmp/dockerd.log 2>&1 &
for i in $(seq 1 30); do
  docker info > /dev/null 2>&1 && break
  sleep 1
done
if docker info > /dev/null 2>&1; then
  echo "Docker is ready"
else
  echo "WARNING: Docker did not start (is privileged mode on?). Jobs that use Docker will fail."
fi

# 2. Register this MicroVM as a self-hosted runner for the repository.
./config.sh --unattended --replace \
  --url "$REPO_URL" \
  --token "$RUNNER_TOKEN" \
  --name "$MICROVM_NAME" \
  --labels "microvm,$RUN_LABEL"

# 3. Wait for jobs. This keeps running until the MicroVM is deleted.
exec ./run.sh
