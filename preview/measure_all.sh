#!/bin/bash
# usage: WS=390x844 bash preview/measure_all.sh   (needs preview/out built). Per-text-node contrast at scroll 0, 0.5 and 1.
export NODE_PATH=../Langvi/node_modules
BAG='data={"bag":[{"pid":"tank","size":"S","colour":"White","qty":1},{"pid":"denim","size":"M","colour":"Indigo","qty":1}],"favs":["hood","slip","denim"]}'
ORD='data={"orders":[{"id":"RT-1001","lines":[{"pid":"tank","size":"S","colour":"White","qty":1}],"subtotal":29,"shipping":9,"discount":0,"total":38,"placedAt":"2026-11-29T10:00:00.000Z","stage":2,"ship":{"name":"Alex Morgan","address":"12 Example Street","city":"Cairo"}}],"favs":["hood"]}'
NAMES="explore list product bag checkout favs profile order onboarding signup"
for w in ${WS:-390x844 360x640}; do for f in ${FS:-0 0.5 1}; do
  d=/tmp/tx-$w-$f; mkdir -p $d/img; rm -f $d/*.json
  W=${w%x*} H=${w#*x} SCROLL=$f TEXTS=$d timeout 60 node preview/shoot.js 'explore=r=explore' 'list=r=list:{"kind":"Jackets"}' 'product=r=product:{"id":"slip"}' 'bag=r=bag&'"$BAG" 'checkout=r=checkout&'"$BAG" 'favs=r=favs&'"$BAG" 'profile=r=profile&'"$ORD" 'order=r=order:{"id":"RT-1001"}&'"$ORD" 'onboarding=r=onboarding&guest=1' 'signup=r=signup&guest=1' >/dev/null 2>&1
  for n in $NAMES; do mv docs/screens/$n.png $d/img/; done
  echo "== $w scroll=$f"; SC=2 NAV=74 python3 tools/measure_text.py $d $d/img $NAMES
done; done
