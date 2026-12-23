#!/bin/sh
set -eu

mode=$1
version=$2
fail() { echo "$1" >&2; exit 1; }

expected=$(node -p "require('./package.json').version")
[ -n "$version" ] && [ "$version" = "$expected" ] ||
    fail "Specify version=$expected to match package.json."

head=$(git rev-parse HEAD)
check_tree() {
    changes=$(git status --porcelain)
    [ -z "$changes" ] || fail "Commit or remove pending changes before releasing."
    current=$(git rev-parse HEAD)
    [ "$current" = "$head" ] || fail "HEAD changed during validation."
}

check_tree
tag="refs/tags/$version"
if git show-ref --verify --quiet "$tag"; then
    fail "Local tag $version already exists."
fi
remote=$(git ls-remote --refs origin "$tag")
[ -z "$remote" ] || fail "Remote tag $version already exists."

make check
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
archive=$(npm pack --silent --ignore-scripts --pack-destination "$work")
(
    cd "$work"
    printf '%s\n' '{"private":true}' > package.json
    npm install --no-audit --no-fund "./$archive"
    node --input-type=module -e "import { noteIndex } from 'traste'; if (noteIndex('Bb') !== 1) throw Error('ESM')"
    node --input-type=commonjs -e "if (require('traste').noteIndex('Bb') !== 1) throw Error('CommonJS')"
    test -s node_modules/traste/MIGRATION.md
    test -s node_modules/traste/img/ukulele-fretboard.png
)
check_tree
echo "Verified $archive at $head."
[ "$mode" = release ] || exit 0

# Publish exactly the archive installed above and push only this release tag.
npm publish "$work/$archive"
git tag -a "$version" "$head" -m "Create version $version"
git push origin "$tag:$tag"
