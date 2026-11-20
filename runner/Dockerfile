# A GitHub Actions runner image for DigitalOcean MicroVMs.
#
# GitHub's official runner image already contains the runner, git, sudo and the
# Docker engine (dockerd, containerd, the docker CLI and buildx). We add iptables,
# which dockerd needs for container networking, and a start script that launches
# Docker and registers the runner.
FROM ghcr.io/actions/actions-runner:latest

USER root
RUN apt-get update \
    && apt-get install -y --no-install-recommends iptables \
    && rm -rf /var/lib/apt/lists/*
USER runner

# Keep Docker's data off the image's own overlay filesystem, like the official docker:dind image
VOLUME /var/lib/docker

COPY --chmod=755 start.sh /home/runner/start.sh

CMD ["/home/runner/start.sh"]
