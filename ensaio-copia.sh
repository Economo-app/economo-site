# Price City: ENSAIO de restauração. Colar no Cloud Shell (projeto economo-app). Pode repetir.
# Pega a cópia mais nova e monta um banco SEPARADO, com nome "ensaio-...". O app continua no banco de sempre, que não é tocado.
# Depois conta as fichas dos dois bancos (só a quantidade: não mostra dado de ninguém). Não tem senha nem segredo.
(
P=economo-app; B='(default)'; G="gcloud --quiet --project=$P"
erro() { echo; echo "=== DEU ERRO em: $1. O banco do app não foi tocado. Mande um print desta tela ==="; exit 1; }
conta() { # banco, pasta: devolve só um número
  curl -s -m 60 -X POST -H "Authorization: Bearer $T" -H "Content-Type: application/json" \
    -d "{\"structuredAggregationQuery\":{\"structuredQuery\":{\"from\":[{\"collectionId\":\"$2\",\"allDescendants\":true}]},\"aggregations\":[{\"alias\":\"n\",\"count\":{}}]}}" \
    "https://firestore.googleapis.com/v1/projects/$P/databases/$1/documents:runAggregationQuery" | tr -d ' \n' | grep -o '"integerValue":"[0-9]*"' | grep -o '[0-9]*'
}
echo "1 de 3: procurando a cópia mais nova"
L=$($G firestore backups list --sort-by=~snapshotTime --format='value(name,state,database)') || erro "listar as cópias"
C=$(printf '%s\n' "$L" | grep -F "/databases/$B" | grep -w READY | head -1 | cut -f1)
[ -n "$C" ] || { echo "Ainda não há cópia pronta. Espere até amanhã e cole de novo."; exit 0; }
N=ensaio-$(printf '%s' "${C##*/}" | tr -cd 'a-z0-9' | cut -c1-12)   # o mesmo nome para a mesma cópia: colar de novo não cria outro
echo "2 de 3: montando o banco separado $N (pode levar vários minutos)"
if $G firestore databases describe --database="$N" --format=none 2>/dev/null; then echo "   Ele já existe: vou só conferir."
else $G firestore databases restore --source-backup="$C" --destination-database="$N" --format=none || erro "montar o banco do ensaio"; fi
echo "3 de 3: contando as fichas"
i=0; X=""; while [ $i -lt 60 ]; do T=$(gcloud auth print-access-token) || erro "confirmar a sua conta"; X=$(conta "$N" usuarios); [ -n "$X" ] && break; i=$((i + 1)); echo "   Ainda copiando…"; sleep ${ESPERA:-20}; done
[ -n "$X" ] || { echo "Ainda não terminou. Espere meia hora e cole de novo: ele continua daqui."; exit 0; }
RUIM=0; printf '%-26s %10s %10s\n' "Ficha" "No app" "No ensaio"
for k in usuarios cadastros mercados perfis renda faturas; do a=$(conta "$B" $k); b=$(conta "$N" $k); printf '%-26s %10s %10s\n' "$k" "${a:-?}" "${b:-?}"
  [ -n "$a" ] && [ -n "$b" ] || RUIM=1; [ $((${b:-0} * 10)) -lt $((${a:-0} * 9)) ] && RUIM=1; done
echo; [ $RUIM = 0 ] && echo "=== PRONTO: a cópia voltou e as quantidades batem. Diferença pequena é normal: é o que mudou depois da cópia ===" || echo "=== ATENÇÃO: algo não bateu. Mande um print desta tela ==="
echo "Agora apague o banco do ensaio (ele tem dados das pessoas). O nome dele é: $N"
)
