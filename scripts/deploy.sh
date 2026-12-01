#!/usr/bin/env bash

set -euo pipefail

image="${1:?Usage: deploy.sh IMAGE:TAG}"

container="cicd-lab-app"

previous_image="$(docker inspect \
  --format '{{.Config.Image}}' "$container" 2>/dev/null || true)"

echo "Pulling image: $image"

docker pull "$image"

docker rm -f "$container" >/dev/null 2>&1 || true

rollback() {
    echo "Deployment failed. Attempting rollback."

    docker logs "$container" >&2 || true
    docker rm -f "$container" >/dev/null 2>&1 || true

    if [[ -n "$previous_image" ]]; then
        docker run -d \
          --name "$container" \
          --restart unless-stopped \
          -p 8080:3000 \
          "$previous_image"

        echo "Rolled back to $previous_image"
    else
        echo "No previous image available for rollback."
    fi
}

if ! docker run -d \
    --name "$container" \
    --restart unless-stopped \
    -p 8080:3000 \
    "$image"; then

    rollback
    exit 1
fi

if ! curl --fail --silent --show-error \
    --retry 10 \
    --retry-connrefused \
    --retry-delay 2 \
    http://127.0.0.1:8080/health; then

    rollback
    exit 1
fi

echo "Deployment successful: $image"