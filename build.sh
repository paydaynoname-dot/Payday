#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
APP="$WORK/Payload/Nightfall.app"
mkdir -p "$APP"
SDK="$(xcrun --sdk iphoneos --show-sdk-path)"
xcrun --sdk iphoneos clang -isysroot "$SDK" -target arm64-apple-ios15.0 \
  -fobjc-arc -Os -framework Foundation -framework UIKit -framework WebKit \
  -framework CoreGraphics iOS/main.m -o "$APP/Nightfall"
cp iOS/Info.plist iOS/Icon60*.png "$APP/"
cp -R Web "$APP/Web"
plutil -lint "$APP/Info.plist"
xcrun lipo -verify_arch arm64 "$APP/Nightfall"
test -s "$APP/Web/index.html"
test -s "$APP/Web/three.min.js"
OUTPUT="$PWD/out/Nightfall.ipa"
rm -f "$OUTPUT"
(cd "$WORK"; COPYFILE_DISABLE=1 /usr/bin/zip -q -r "$OUTPUT" Payload)
unzip -t "$OUTPUT"
