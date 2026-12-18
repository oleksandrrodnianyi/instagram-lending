for f in ../i18n/*.json; do
  l=$(basename $f .json); loc=$(node -p "require('$f').meta.ogLocale.replace('_','-')")
  mkdir -p out/$l; node shoot.mjs $l $loc out/$l &
  while [ $(jobs -r | wc -l) -ge 4 ]; do sleep 0.3; done
done; wait
