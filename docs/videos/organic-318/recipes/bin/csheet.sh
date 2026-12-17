# csheet.sh in.mp4 out.png : 2 fps contact sheet with the time on each frame
ffmpeg -v error -y -i "$1" -vf "fps=2,scale=180:320,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='%{pts\:flt\:0\:%.1f}':fontcolor=yellow:fontsize=18:x=4:y=4:box=1:boxcolor=black@0.6,tile=12x5" -frames:v 1 "$2"
