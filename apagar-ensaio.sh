# Price City: apaga SÓ os bancos de ensaio (nome começando com "ensaio-"). O banco do app é recusado aqui e também tem a trava do Google.
(
G="gcloud --quiet --project=economo-app"
L=$($G firestore databases list --format='value(name)') || { echo "=== DEU ERRO ao listar. Mande um print ==="; exit 1; }
n=0; for x in $L; do b=${x##*/}; case "$b" in ensaio-*) echo "Apagando $b"; $G firestore databases delete --database="$b" --format=none || { echo "=== DEU ERRO. Mande um print ==="; exit 1; }; n=$((n + 1)) ;; esac; done
echo "=== PRONTO: $n banco(s) de ensaio apagado(s). O banco do app continua lá ==="
)
