#!/bin/bash
# usage: sheet.sh out.png files...
out=$1; shift
montage "$@" -tile 2x -geometry 640x360+2+2 -label '%f' -pointsize 14 "$out"
