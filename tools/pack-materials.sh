#!/usr/bin/env bash
# From the project root, fetch CC0 originals, verify and encode runtime maps.
set -eu
mkdir -p public/materials
cache=$(mktemp -d)
while read -r repo path hash; do
  src="$cache/${path##*/}"
  curl -fsSL "https://raw.githubusercontent.com/zuujis-cc0/ambientcg-$repo/HEAD/$path" -o "$src"
  printf '%s  %s\n' "$hash" "$src" | sha256sum -c -
  if [[ $src == *.exr ]]; then
    cp "$src" public/materials/
  else
    convert "$src" -strip -quality 87 "public/materials/$(basename "$src" .jpg).webp"
  fi
done <tools/materials.sha256.txt
mkdir -p public/materials/mobile
for img in public/materials/*.webp; do
  convert "$img" -resize 512x512 -quality 83 "public/materials/mobile/${img##*/}"
done
