#!/bin/bash
# usage: bash preview/shoot_all.sh   (run from project root after: node preview/build.mjs)
export NODE_PATH=../Langvi/node_modules
BAG='data={"bag":[{"pid":"tank","size":"S","colour":"White","qty":1},{"pid":"denim","size":"M","colour":"Indigo","qty":1}],"favs":["hood","slip","denim"]}'
ORD='data={"orders":[{"id":"RT-1001","lines":[{"pid":"tank","size":"S","colour":"White","qty":1},{"pid":"slip","size":"S","colour":"Midnight","qty":1}],"subtotal":114,"shipping":0,"discount":0,"total":123,"placedAt":"2026-11-29T10:00:00.000Z","stage":2,"ship":{"name":"Alex Morgan","address":"12 Example Street","city":"Cairo"}}],"favs":["hood"]}'
CLICK() { echo "document.querySelector('[aria-label=\"$1\"]').click()"; }
PH=${1:-all}
if [ $PH = all ] || [ $PH = a ]; then
rm -f docs/screens/*.png; mkdir -p docs/screens/scroll-end
node preview/shoot.js 'onboarding=r=onboarding&guest=1' 'signup=r=signup&guest=1' 'signin=r=signin&guest=1' 'explore=r=explore' 'list=r=list:{"kind":"Jackets"}' 'filter=r=list:{"kind":"Jackets","sheet":true}' 'product=r=product:{"id":"slip"}' 'bag=r=bag&'"$BAG" 'checkout=r=checkout&'"$BAG" 'favs=r=favs&'"$BAG" 'profile=r=profile&'"$ORD" 'orders=r=orders&'"$ORD" 'order=r=order:{"id":"RT-1001"}&'"$ORD" 'ordered=r=ordered:{"id":"RT-1001"}' 'bag-empty=r=bag' 'favs-empty=r=favs' 'kids=r=explore'
ACT="$(CLICK 'Place order · $127.00')" node preview/shoot.js 'checkout-errors=r=checkout&'"$BAG"
ACT="$(CLICK 'Add to bag')" node preview/shoot.js 'product-size-error=r=product:{"id":"denim"}'
ACT="$(CLICK 'Kids')" node preview/shoot.js 'kids=r=explore'
ACT="$(CLICK 'Create account')" node preview/shoot.js 'signup-errors=r=signup&guest=1'
fi
if [ $PH = all ] || [ $PH = b ]; then
for dims in "390 844" "360 640"; do
  set -- $dims
  for spec in 'explore=r=explore' 'list=r=list:{"kind":"Jackets"}' 'product=r=product:{"id":"slip"}' 'bag=r=bag&'"$BAG" 'checkout=r=checkout&'"$BAG" 'profile=r=profile&'"$ORD" 'order=r=order:{"id":"RT-1001"}&'"$ORD" 'onboarding=r=onboarding&guest=1' 'signup=r=signup&guest=1'; do
    n=${spec%%=*}; W=$1 H=$2 SCROLL=1 node preview/shoot.js "$spec"; mv docs/screens/$n.png docs/screens/scroll-end/$n-$1x$2.png
  done
done
fi
if [ $PH = all ] || [ $PH = c ]; then
# top-of-screen at 360x640 too
for spec in 'explore=r=explore' 'product=r=product:{"id":"slip"}' 'bag=r=bag&'"$BAG" 'checkout=r=checkout&'"$BAG"; do n=${spec%%=*}; W=360 H=640 node preview/shoot.js "$spec"; mv docs/screens/$n.png docs/screens/scroll-end/$n-top-360x640.png; done
fi
if [ $PH = all ] || [ $PH = d ]; then
# the scroll-end pass consumed the plain shots of these screens; take them again
node preview/shoot.js 'explore=r=explore' 'list=r=list:{"kind":"Jackets"}' 'product=r=product:{"id":"slip"}' 'bag=r=bag&'"$BAG" 'checkout=r=checkout&'"$BAG" 'profile=r=profile&'"$ORD" 'order=r=order:{"id":"RT-1001"}&'"$ORD" 'onboarding=r=onboarding&guest=1' 'signup=r=signup&guest=1'
fi
