# Price City: liga a cópia de segurança DIÁRIA do banco. Colar UMA vez no Cloud Shell (projeto economo-app). Pode repetir sem problema.
# Não apaga nem muda nenhum dado das pessoas. Não tem senha nem segredo neste arquivo.
# O que faz: 1) confere o banco; 2) liga a trava do Google que impede apagar o banco por engano; 3) manda o Google copiar o banco todo dia; 4) confere.
(
P=economo-app            # o projeto (é público: está na configuração do app)
B='(default)'            # o banco que o app usa
GUARDA=28d               # cada cópia fica guardada 28 dias e depois o Google apaga só a cópia
G="gcloud --quiet --project=$P"
erro() { echo; echo "=== DEU ERRO em: $1. Nada foi apagado. Mande um print desta tela ==="; exit 1; }

echo "1 de 4: conferindo o banco"
L=$($G firestore databases describe --database="$B" --format='value(locationId)') && [ -n "$L" ] || erro "achar o banco"
echo "   Banco encontrado. Fica em: $L"

echo "2 de 4: ligando a trava contra apagar o banco por engano"
$G firestore databases update --database="$B" --delete-protection --format=none || erro "ligar a trava"

echo "3 de 4: ligando a cópia diária"
A=$($G firestore backups schedules list --database="$B" --format=json) || erro "ver se já existe cópia ligada"
case "$A" in
  *dailyRecurrence*) echo "   A cópia diária já estava ligada. Não mexi nela." ;;
  *) $G firestore backups schedules create --database="$B" --recurrence=daily --retention=$GUARDA --format=none || erro "ligar a cópia" ;;
esac

echo "4 de 4: conferindo"
A=$($G firestore backups schedules list --database="$B" --format=json) || erro "conferir"
case "$A" in *dailyRecurrence*) ;; *) erro "conferir (a cópia não apareceu na lista)" ;; esac
S=$(printf '%s' "$A" | grep -o '"retention": *"[0-9]*s"' | head -1 | grep -o '[0-9]*')
[ -n "$S" ] && echo "   Cada cópia fica guardada $((S / 86400)) dias."
echo; echo "=== PRONTO: cópia diária ligada. A primeira aparece depois que o Google fizer a primeira cópia. Confira amanhã ==="
)
