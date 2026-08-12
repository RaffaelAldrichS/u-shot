#!/bin/bash
# Download GeoLite2-City.mmdb from MaxMind
# Usage: MAXMIND_LICENSE_KEY=your_key bash scripts/download-geolite2.sh

set -e

if [ -z "$MAXMIND_LICENSE_KEY" ]; then
  echo "Error: MAXMIND_LICENSE_KEY environment variable not set"
  echo "Usage: MAXMIND_LICENSE_KEY=your_key bash scripts/download-geolite2.sh"
  exit 1
fi

EDITION="GeoLite2-City"
OUTPUT_DIR="data"
OUTPUT_FILE="$OUTPUT_DIR/GeoLite2-City.mmdb"

mkdir -p "$OUTPUT_DIR"

URL="https://download.maxmind.com/app/geoip_download?edition_id=${EDITION}&license_key=${MAXMIND_LICENSE_KEY}&suffix=tar.gz"

echo "Downloading $EDITION..."
curl -o /tmp/geolite2.tar.gz "$URL"

echo "Extracting..."
tar -xzf /tmp/geolite2.tar.gz -C /tmp

MMDB_FILE=$(find /tmp -name "GeoLite2-City.mmdb" | head -1)
if [ -z "$MMDB_FILE" ]; then
  echo "Error: mmdb file not found in archive"
  exit 1
fi

mv "$MMDB_FILE" "$OUTPUT_FILE"
rm -f /tmp/geolite2.tar.gz
echo "Done! File saved to $OUTPUT_FILE"
