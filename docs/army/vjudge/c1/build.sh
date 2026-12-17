#!/bin/bash
# builds anonymised judge packs c1/<pack>/ from LIST.txt (3 at a time); KEY per pack
cd "/home/user/Ny mappe/docs"
while IFS='|' read -r p id f; do
  mkdir -p army/vjudge/c1/$p; echo "$id $f" >> army/vjudge/c1/$p/KEY.txt
  python3 "/home/user/Ny mappe/tools/judge/vpack.py" "$f" army/vjudge/c1/$p $id </dev/null >/dev/null 2>&1 &
  while [ $(jobs -r | wc -l) -ge 3 ]; do sleep 1; done
done < army/vjudge/c1/LIST.txt
wait; echo PACKS-DONE; ls army/vjudge/c1/*/ | grep -c sheet
