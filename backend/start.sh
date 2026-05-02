#!/bin/bash
# Start the Sentinel backend
cd "$(dirname "$0")"

if [ ! -d "venv" ]; then
  echo "Creating Python venv..."
  python3 -m venv venv
  ./venv/bin/pip install -r requirements.txt -q
fi

if [ -f ".env" ]; then
  export $(grep -v '^#' .env | xargs)
fi

if [ -z "$ANTHROPIC_API_KEY" ]; then
  echo "Warning: ANTHROPIC_API_KEY not set. Add it to backend/.env"
  echo "The /api/analyze guardrail endpoint won't work without it."
  echo "Use 'python simulate.py --fast' for mock events instead."
  echo ""
fi

echo "Starting Sentinel backend on port ${SENTINEL_PORT:-7331}..."
./venv/bin/python main.py
