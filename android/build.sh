#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
SDK=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
BT="$SDK/build-tools/${ACORN_BUILD_TOOLS:-35.0.0}"
PLATFORM="$SDK/platforms/android-35/android.jar"
if [[ -z "$SDK" || ! -r "$PLATFORM" || ! -x "$BT/aapt2" ]]; then
  echo "Set ANDROID_HOME and install Android SDK Platform 35 and Build Tools 35.0.0." >&2
  exit 1
fi
if [[ -n "${JAVA_HOME:-}" ]]; then export PATH="$JAVA_HOME/bin:$PATH"; fi
export PATH="$BT:$PATH"
for util in node javac keytool zip aapt2 d8 zipalign apksigner; do
  command -v "$util" >/dev/null || { echo "Missing $util" >&2; exit 1; }
done
mkdir -p build ../dist
job="$(mktemp -d "$PWD/build/compile.XXXXXX")"
trap 'rm -rf "$job"' EXIT
mkdir -p "$job"/{classes,dex,assets}
cp -R res "$job/res"
mkdir -p "$job/res/drawable-nodpi"
node icon.cjs "$job/res/drawable-nodpi/acorn_hero.webp"
node adapt.cjs "$job/assets"
if [[ -n "${ACORN_KEYSTORE:-}" || -n "${ACORN_PASSWORD_FILE:-}" || -n "${ACORN_KEY_ALIAS:-}" ]]; then
  : "${ACORN_KEYSTORE:?Set the absolute path to the release keystore}"
  : "${ACORN_PASSWORD_FILE:?Set the absolute path to the release password file}"
  : "${ACORN_KEY_ALIAS:?Set the release key alias}"
  [[ -r "$ACORN_KEYSTORE" && -r "$ACORN_PASSWORD_FILE" ]] || { echo 'Signing files unavailable' >&2; exit 1; }
  key="$ACORN_KEYSTORE"
  alias_name="$ACORN_KEY_ALIAS"
  pass="file:$ACORN_PASSWORD_FILE"
  output=../dist/acorn-family.apk
  cp AndroidManifest.xml "$job/AndroidManifest.xml"
else
  # Keep a separate application ID so local builds never replace release saves.
  sed -e 's/package="studio.acorn.cloudjourney"/package="studio.acorn.cloudjourney.dev"/' \
      -e 's/android:name=".GameActivity"/android:name="studio.acorn.cloudjourney.GameActivity"/' \
      AndroidManifest.xml >"$job/AndroidManifest.xml"
  key="$PWD/build/dev.p12"
  alias_name=androiddebugkey
  pass=pass:android
  output=../dist/acorn-family-dev.apk
  if [[ ! -f "$key" ]]; then
    keytool -genkeypair -alias "$alias_name" -dname 'CN=Local Android Development' \
      -keyalg RSA -keysize 2048 -validity 3650 -keystore "$key" -storetype PKCS12 -storepass android
  fi
fi
aapt2 compile --dir "$job/res" -o "$job/resources.zip"
aapt2 link -o "$job/app.apk" -I "$PLATFORM" --manifest "$job/AndroidManifest.xml" -A "$job/assets" -0 webp "$job/resources.zip"
javac -encoding UTF-8 -Xlint:-options -source 8 -target 8 -bootclasspath "$PLATFORM:$BT/core-lambda-stubs.jar" \
  -classpath "$PLATFORM" -d "$job/classes" src/GameActivity.java
d8 --release --min-api 26 --lib "$PLATFORM" --output "$job/dex" "$job"/classes/studio/acorn/cloudjourney/*.class
zip -q -j "$job/app.apk" "$job/dex/classes.dex"
zipalign -f -p 4 "$job/app.apk" "$job/aligned.apk"
apksigner sign --ks "$key" --ks-key-alias "$alias_name" --ks-pass "$pass" \
  --v4-signing-enabled false --out "$job/signed.apk" "$job/aligned.apk"
apksigner verify "$job/signed.apk"
zipalign -c -p 4 "$job/signed.apk"
mv "$job/signed.apk" "$output"
echo "$output"
