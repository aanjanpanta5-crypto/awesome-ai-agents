#!/usr/bin/env bash
# Turns one photo from a shoot into the five web files the site uses, so new photos load fast on phones:
#   images/NAME.jpg and NAME.webp              720 x 900   (shop cards and product pages)
#   images/NAME-large.jpg and NAME-large.webp  1080 x 1350 (zoom and share images)
#   images/NAME-thumb.jpg                       160 x 200   (colour swatches, zoom thumbnails)
# Crops to 4:5 from the centre (the same shape as every other product photo) and removes all
# hidden data from the photo, including the GPS location phones save, so no address leaks.
#
# Usage (from the clothing-brand-website folder):
#   tools/prepare-photos.sh ~/shoot/IMG_1234.jpg printed-tee-black
# Then in products.js give that colour its photo and a plain description of what the photo shows:
#   ['Black', '#1c1c1c', 'images/printed-tee-black.jpg', 'Front of the black Printed Tee']
# Extra photos of the same colour (back, fabric close-up, logo or print close-up, inside label) go in gallery:
#   tools/prepare-photos.sh ~/shoot/IMG_1240.jpg printed-tee-black-back
#   gallery: { Black: [['images/printed-tee-black-back.jpg', 'Back of the black Printed Tee']] }
# docs/PHOTOS.md lists every name and description for all 10 pieces (run node tools/check-site.js --photos to refresh it).
# The product page then shows small photos under the big one, and shoppers can swipe between them.
#
# Photos are cached on visitors' phones for a week, so this never overwrites an existing name.
# For a replacement photo, use a new name (e.g. printed-tee-black-2).
set -euo pipefail

if [ $# -ne 2 ]; then
  echo "Usage: tools/prepare-photos.sh PHOTO NAME   (NAME like printed-tee-black: lowercase letters, numbers, dashes)" >&2
  exit 1
fi
src=$1
name=$2
if [ ! -f "$src" ]; then echo "No photo at $src" >&2; exit 1; fi
if ! [[ $name =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then echo "NAME must be lowercase letters, numbers and dashes, like printed-tee-black" >&2; exit 1; fi
if grep -qx "$name" "$(dirname "$0")/retired-photo-names.txt"; then echo "$name was used for an older photo that phones may still have saved. Use $name-2 instead." >&2; exit 1; fi
command -v convert >/dev/null || { echo "Needs ImageMagick (the convert command)" >&2; exit 1; }

dir=$(cd "$(dirname "$0")/.." && pwd)/images
out=$dir/$name
for f in "$out.jpg" "$out.webp" "$out-large.jpg" "$out-large.webp" "$out-thumb.jpg"; do
  if [ -e "$f" ]; then echo "images/$(basename "$f") already exists. Pick a new name so phones don't keep the old photo." >&2; exit 1; fi
done

# size, then JPEG quality
make() { # $1 = WxH, $2 = output file, $3 = quality
  convert "$src" -auto-orient -strip -colorspace sRGB -resize "$1^" -gravity center -extent "$1" \
    -sampling-factor 4:2:0 -interlace Plane -quality "$3" "$2"
}
make 720x900   "$out.jpg"       82
make 1080x1350 "$out-large.jpg" 82
make 160x200   "$out-thumb.jpg" 72
convert "$out.jpg"       -quality 80 -define webp:method=6 "$out.webp"
convert "$out-large.jpg" -quality 80 -define webp:method=6 "$out-large.webp"

for f in "$out.jpg" "$out.webp" "$out-large.jpg" "$out-large.webp" "$out-thumb.jpg"; do
  printf '%-40s %6s KB\n' "images/$(basename "$f")" "$(( $(wc -c < "$f") / 1024 ))"
done
echo "Next: add 'images/$name.jpg' and a description of the photo to products.js."
