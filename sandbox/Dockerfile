# Stage 1: Build/Setup
FROM alpine:3.19

# Prevent APK from caching and install minimal dev tools
RUN apk add --no-cache \
    python3 \
    py3-pip \
    git \
    curl \
    bash \
    sudo

# Create a non-root user 'sentinel-dev'
RUN addgroup -S sentinel-group && \
    adduser -S sentinel-dev -G sentinel-group -h /home/sentinel-dev -s /bin/bash

# Set up working directory
WORKDIR /home/sentinel-dev/app
RUN chown -R sentinel-dev:sentinel-group /home/sentinel-dev

# Remove dangerous binaries or restrict them
# For a hardened sandbox, we might want to remove 'sudo' or restrict it
# but for now we'll just ensure the user isn't in sudoers.
RUN rm -rf /var/cache/apk/*

# Switch to the non-root user
USER sentinel-dev

# Set environment variables
ENV PS1="[sentinel-sandbox] \w \$ "
ENV PYTHONUNBUFFERED=1

# Expose a default port (placeholder for app development)
EXPOSE 8080

# Health check to ensure the container is running and healthy
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/ || exit 1

# Default command
CMD ["/bin/bash"]
