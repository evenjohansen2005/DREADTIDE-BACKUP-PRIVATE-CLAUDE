# fit.sh in.mp4 out.mp4 : two-pass x264 so the file is under 9.5 MB (audio copied as 128k aac)
IN=$1; OUT=$2; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
VB=$(python3 -c "print(int((9.2e6*8/$D - 132e3)/1000))"); [ $VB -gt 6000 ] && VB=6000
cd $(dirname $OUT); P=$(basename $OUT .mp4)
ffmpeg -v error -y -i "$IN" -c:v libx264 -preset slow -b:v ${VB}k -pass 1 -passlogfile $P -an -f mp4 /dev/null
ffmpeg -v error -y -i "$IN" -c:v libx264 -preset slow -b:v ${VB}k -pass 2 -passlogfile $P -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$OUT"
rm -f $P*.log*; echo "$OUT $(stat -c %s $OUT) bytes, video ${VB}k"
