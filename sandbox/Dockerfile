FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive

# Install SSH and basic tools
RUN apt-get update && apt-get install -y \
    openssh-server \
    python3 \
    curl \
    git \
    sudo \
    wget \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies for security monitor
RUN apt-get update && apt-get install -y python3-psutil

# Pre-install VS Code Server (Commit: 7d842fb85a0275a4a8e4d7e040d2625abbf7f084)
RUN mkdir -p /home/sentinel-dev/.vscode-server/bin/7d842fb85a0275a4a8e4d7e040d2625abbf7f084 && \
    wget -qO- https://update.code.visualstudio.com/commit:7d842fb85a0275a4a8e4d7e040d2625abbf7f084/server-linux-x64/stable | tar -xz -C /home/sentinel-dev/.vscode-server/bin/7d842fb85a0275a4a8e4d7e040d2625abbf7f084 --strip-components 1

# Copy security monitor
COPY ./monitor/monitor.py /home/sentinel-dev/monitor.py

# Setup SSH
RUN mkdir -p /run/sshd && \
    echo "PasswordAuthentication yes" >> /etc/ssh/sshd_config && \
    echo "PermitRootLogin no" >> /etc/ssh/sshd_config && \
    echo "AllowTcpForwarding yes" >> /etc/ssh/sshd_config && \
    echo "X11Forwarding yes" >> /etc/ssh/sshd_config

# Setup user
RUN useradd -m -s /bin/bash sentinel-dev && \
    echo 'sentinel-dev:sentinel-pass' | chpasswd

# Setup app directory
WORKDIR /home/sentinel-dev/app
RUN chown -R sentinel-dev:sentinel-dev /home/sentinel-dev

EXPOSE 22 8080

# Start sshd with logging
CMD ["/usr/sbin/sshd", "-D", "-e"]
