#!/usr/bin/env bash
# Hero loop from the client's restaurant film (D85).
#
# The whole film, every clip in order, with its transitions remade: the film dips to black
# between clips every 2–5 s, which behind the hero text reads as the page flashing dark,
# so the dark part of each dip is cut and the clips crossfade instead. The last clip
# fades back into the first, so the loop has no seam. The result is a master clip that
# scripts/video.sh then encodes:
#
#   npm run video:hero-cut                       # writes .cache/video/hero-cut.mp4
#   HERO_SRC=.cache/video/hero-cut.mp4 CLIP_FPS=48 MAX_MP4_MB=12 VP9_CRF=44 npm run video
#
# Phones held upright get their own 9:16 cut (D88), cropped from the 4K film so it stays
# sharp, each clip framed on its subject (the third field of SHOTS: the centre of the 9:16
# window as a fraction of the frame's width):
#   ORIENT=portrait npm run video:hero-cut       # writes .cache/video/hero-cut-portrait.mp4
#   CLIP_NAME=hero-portrait ORIENT=portrait SIZES=1280 HERO_SRC=.cache/video/hero-cut-portrait.mp4 \
#     CLIP_FPS=48 MAX_MP4_MB=6 VP9_CRF=44 npm run video
#
# FILM overrides the source; FFMPEG the binary.
set -euo pipefail

cd "$(dirname "$0")/.."
FFMPEG="${FFMPEG:-ffmpeg}"
FILM="${FILM:-../sotto sotto assets/video/restaurant-film.mov}"
WORK=.cache/video
ORIENT="${ORIENT:-landscape}"
if [[ "$ORIENT" == portrait ]]; then OUT=$WORK/hero-cut-portrait.mp4; else OUT=$WORK/hero-cut.mp4; fi
FPS=48
FADE=0.35

command -v "$FFMPEG" >/dev/null || {
  echo "✗ ffmpeg not found. Install it (apt install ffmpeg) or set FFMPEG=/path/to/ffmpeg." >&2
  exit 1
}
[[ -f "$FILM" ]] || { echo "✗ Missing film: $FILM" >&2; exit 1; }
mkdir -p "$(dirname "$OUT")"

# Every clip of the film, in order, start|end in seconds, then where the portrait cut's 9:16
# window sits (its centre, as a fraction of the frame's width). Only the transitions change: the
# film's dips to black are cut where the fade falls below 70% of the clip's brightness
# (measured per frame), and the clips are joined by short crossfades instead.
SHOTS=(
  "0.000|1.542|0.5"   # guests reading the menu board on North Parade
  "1.917|4.917|0.45"   # the entrance courtyard
  "5.458|8.542|0.5"   # down the passage to the door
  "9.167|13.833|0.5"  # the cellar: Est. barrel, champagne rack
  "14.458|17.042|0.5" # the photo wall
  "17.417|18.542|0.5" # the wine cellar
  "19.083|20.917|0.5" # the wine cellar, closer
  "21.417|23.750|0.5" # the wine room
  "24.292|28.167|0.5" # the onyx bar
  "28.667|30.417|0.5" # the bar and the vault
  "30.833|33.125|0.5" # along the bar
  "33.625|36.792|0.5" # the vaulted dining room
  "37.125|40.917|0.5" # the dining room
  "41.458|43.458|0.5" # flambé
  "44.000|45.333|0.45" # plating the mushrooms
  "46.000|48.083|0.45" # tossing the penne
  "48.500|51.625|0.5" # the grill
  "52.292|54.792|0.45" # the sauce pour
)
sequence=("${SHOTS[@]}" "${SHOTS[0]}") # first shot again, for the seamless loop

# Smooth motion: some shots are 20 fps footage stretched to 24 by repeating every sixth
# frame (a hitch four times a second). Drop the repeats, then motion-interpolate every
# shot to $FPS so the slow camera moves glide instead of judder. One shot per ffmpeg run:
# interpolating them all in one graph runs out of memory.
echo "→ Interpolating ${#SHOTS[@]} shots from $FILM to $FPS fps"
for i in "${!SHOTS[@]}"; do
  IFS='|' read -r start end centre <<<"${SHOTS[$i]}"
  if [[ "$ORIENT" == portrait ]]; then
    frame="crop=w=ih*9/16:h=ih:x='min(max(iw*$centre-ow/2,0),iw-ow)':y=0,scale=720:1280:flags=lanczos"
  else
    frame="scale=1920:1080:flags=lanczos"
  fi
  "$FFMPEG" -y -loglevel error -ss "$start" -to "$end" -i "$FILM" -an \
    -vf "$frame,setpts=PTS-STARTPTS,mpdecimate,minterpolate=fps=$FPS:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,fps=$FPS,setsar=1,format=yuv420p" \
    -c:v libx264 -crf 10 -preset veryfast "$WORK/shot-$ORIENT-$i.mp4"
  echo "  shot $((i + 1)) done"
done
shot_files=()
for i in "${!SHOTS[@]}"; do shot_files+=("$WORK/shot-$ORIENT-$i.mp4"); done
shot_files+=("$WORK/shot-$ORIENT-0.mp4") # first shot again, for the seamless loop

inputs=()
filters=""
offset=0
for i in "${!shot_files[@]}"; do
  inputs+=(-i "${shot_files[$i]}")
  filters+="[$i:v]settb=1/$FPS,setpts=N/$FPS/TB[v$i];"
done

# Chain crossfades: each starts FADE seconds before the running clip ends.
prev="v0"
running=$(awk -v s="${sequence[0]}" 'BEGIN{split(s,a,"|"); print a[2]-a[1]}')
last=$((${#sequence[@]} - 1))
for i in $(seq 1 "$last"); do
  offset=$(awk "BEGIN{print $running - $FADE}")
  filters+="[$prev][v$i]xfade=transition=fade:duration=$FADE:offset=$offset[x$i];"
  len=$(awk -v s="${sequence[$i]}" 'BEGIN{split(s,a,"|"); print a[2]-a[1]}')
  running=$(awk "BEGIN{print $offset + $len}")
  prev="x$i"
done

# Seamless loop: start where shot 1 is clear of its crossfade, end at the same frame of
# the repeated shot 1 (the end of its crossfade in).
first_len=$(awk -v s="${sequence[0]}" 'BEGIN{split(s,a,"|"); print a[2]-a[1]}')
loop_start=$FADE
loop_end=$(awk "BEGIN{print $offset + $FADE}")
# The trimmed clip begins FADE into shot 1 and ends FADE into the repeated shot 1.
filters+="[$prev]trim=start=$loop_start:end=$loop_end,setpts=PTS-STARTPTS,fps=$FPS[out]"

echo "→ Joining with crossfades"
"$FFMPEG" -y -loglevel error "${inputs[@]}" -filter_complex "$filters" -map "[out]" -an -r "$FPS" \
  -c:v libx264 -crf 12 -preset veryfast -pix_fmt yuv420p "$OUT"
echo "✓ $OUT ($(awk "BEGIN{print $loop_end - $loop_start}") s loop, first shot $first_len s)"
