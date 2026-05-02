FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive

# 1. Install standard tools
RUN apt-get update && apt-get install -y \
    openssh-server \
    python3 \
    python3-psutil \
    python3-watchdog \
    curl \
    git \
    sudo \
    wget \
    tar \
    && rm -rf /var/lib/apt/lists/*

# 2. Pre-install the EXACT VS Code Server version (Commit: 034f571df509819cc10b0c8129f66ef77a542f0e)
# We use a loop and retries to ensure it doesn't get stuck
RUN mkdir -p /home/sentinel-dev/.vscode-server/bin/034f571df509819cc10b0c8129f66ef77a542f0e && \
    (wget --tries=10 --timeout=15 -qO- https://update.code.visualstudio.com/commit:034f571df509819cc10b0c8129f66ef77a542f0e/server-linux-x64/stable | tar -xz -C /home/sentinel-dev/.vscode-server/bin/034f571df509819cc10b0c8129f66ef77a542f0e --strip-components 1 || \
     curl -L --retry 5 https://update.code.visualstudio.com/commit:034f571df509819cc10b0c8129f66ef77a542f0e/server-linux-x64/stable | tar -xz -C /home/sentinel-dev/.vscode-server/bin/034f571df509819cc10b0c8129f66ef77a542f0e --strip-components 1)

# 3. Setup SSH
RUN mkdir -p /run/sshd && \
    echo "PasswordAuthentication yes" >> /etc/ssh/sshd_config && \
    echo "PermitRootLogin no" >> /etc/ssh/sshd_config && \
    echo "AllowTcpForwarding yes" >> /etc/ssh/sshd_config && \
    echo "AddressFamily inet" >> /etc/ssh/sshd_config

# 4. Setup user
RUN useradd -m -s /bin/bash sentinel-dev && \
    echo 'sentinel-dev:sentinel-pass' | chpasswd

# 5. Setup app and permissions
WORKDIR /home/sentinel-dev/app
COPY ./monitor/monitor.py /home/sentinel-dev/monitor.py
RUN chown -R sentinel-dev:sentinel-dev /home/sentinel-dev && \
    chown -R sentinel-dev:sentinel-dev /home/sentinel-dev/.vscode-server

EXPOSE 22 8080

CMD ["/usr/sbin/sshd", "-D", "-e"]
