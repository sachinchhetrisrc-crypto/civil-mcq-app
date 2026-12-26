#!/usr/bin/env bash
set -euo pipefail

# Build a self-contained, signed Android APK directly from the root web app files (no Gradle downloads required).
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS_VERSION="${BUILD_TOOLS_VERSION:-35.0.0}"
PLATFORM_VERSION="${PLATFORM_VERSION:-android-35}"
BUILD_TOOLS="$ANDROID_HOME/build-tools/$BUILD_TOOLS_VERSION"
PLATFORM_JAR="$ANDROID_HOME/platforms/$PLATFORM_VERSION/android.jar"

AAPT2="$BUILD_TOOLS/aapt2"
D8="$BUILD_TOOLS/d8"
ZIPALIGN="$BUILD_TOOLS/zipalign"
APKSIGNER="$BUILD_TOOLS/apksigner"

BUILD_DIR="$SCRIPT_DIR/build"
GEN_DIR="$BUILD_DIR/gen"
OBJ_DIR="$BUILD_DIR/obj"
DEX_DIR="$BUILD_DIR/dex"
ASSETS_DIR="$BUILD_DIR/assets"
RES_COMPILED="$BUILD_DIR/res.zip"
UNSIGNED_APK="$BUILD_DIR/civil-mcq-unsigned.apk"
ALIGNED_APK="$BUILD_DIR/civil-mcq-aligned.apk"
OUT_APK="$ROOT_DIR/CivilMCQ-v1.2.1.apk"

KEYSTORE="${KEYSTORE_PATH:-$SCRIPT_DIR/civilmcq-release.jks}"
KEY_ALIAS="${KEY_ALIAS:-civilmcq}"
KEY_PASS="${KEY_PASS:-civilmcq123}"

echo "[1/7] Cleaning build directory..."
rm -rf "$BUILD_DIR"
mkdir -p "$GEN_DIR" "$OBJ_DIR" "$DEX_DIR" "$ASSETS_DIR/icons"

echo "[2/7] Generating mipmap launcher icons..."
if [ -f "$ROOT_DIR/icons/icon-512.png" ]; then
    python3 - <<PY
import os
from PIL import Image

src_icon = Image.open("$ROOT_DIR/icons/icon-512.png").convert("RGBA")
sizes = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}
for folder, px in sizes.items():
    out_dir = os.path.join("$SCRIPT_DIR/res", folder)
    os.makedirs(out_dir, exist_ok=True)
    resized = src_icon.resize((px, px), Image.Resampling.LANCZOS)
    resized.save(os.path.join(out_dir, "ic_launcher.png"), "PNG")
print("Generated launcher icons for:", ", ".join(sizes.keys()))
PY
else
    echo "Skipping icon generation (existing mipmaps will be used)."
fi

echo "[3/7] Copying web app assets from repo root..."
for f in index.html styles.css db.js parsers.js app.js manifest.json sw.js; do
    cp "$ROOT_DIR/$f" "$ASSETS_DIR/$f"
done
cp "$ROOT_DIR/icons/"* "$ASSETS_DIR/icons/"

echo "[4/7] Compiling resources with aapt2..."
"$AAPT2" compile --dir "$SCRIPT_DIR/res" -o "$RES_COMPILED"
"$AAPT2" link \
    -o "$UNSIGNED_APK" \
    -I "$PLATFORM_JAR" \
    --manifest "$SCRIPT_DIR/AndroidManifest.xml" \
    --java "$GEN_DIR" \
    -A "$ASSETS_DIR" \
    "$RES_COMPILED" \
    --auto-add-overlay

echo "[5/7] Compiling Java sources and dexing..."
find "$SCRIPT_DIR/src" "$GEN_DIR" -name "*.java" > "$BUILD_DIR/sources.txt"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$PLATFORM_JAR" -classpath "$PLATFORM_JAR" -d "$OBJ_DIR" @"$BUILD_DIR/sources.txt"
find "$OBJ_DIR" -name "*.class" > "$BUILD_DIR/classes.txt"
"$D8" --lib "$PLATFORM_JAR" --min-api 24 --output "$DEX_DIR" @"$BUILD_DIR/classes.txt"

echo "[6/7] Packaging classes.dex and aligning APK..."
(cd "$DEX_DIR" && zip -q -u "$UNSIGNED_APK" classes.dex)
"$ZIPALIGN" -f -p 4 "$UNSIGNED_APK" "$ALIGNED_APK"

echo "[7/7] Signing APK..."
if [ ! -f "$KEYSTORE" ]; then
    keytool -genkeypair -v \
        -keystore "$KEYSTORE" \
        -alias "$KEY_ALIAS" \
        -keyalg RSA \
        -keysize 2048 \
        -validity 10000 \
        -storepass "$KEY_PASS" \
        -keypass "$KEY_PASS" \
        -dname "CN=CivilMCQ, OU=App, O=CivilMCQ, L=Kathmandu, S=Bagmati, C=NP"
fi

"$APKSIGNER" sign \
    --ks "$KEYSTORE" \
    --ks-key-alias "$KEY_ALIAS" \
    --ks-pass "pass:$KEY_PASS" \
    --key-pass "pass:$KEY_PASS" \
    --v1-signing-enabled true \
    --v2-signing-enabled true \
    --v3-signing-enabled true \
    --out "$OUT_APK" \
    "$ALIGNED_APK"

echo ""
echo "SUCCESS! Built APK at: $OUT_APK"
ls -lh "$OUT_APK"
