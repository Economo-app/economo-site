# Colar UMA vez no Cloud Shell (console.cloud.google.com, projeto economo-app). Pode repetir sem problema.
# Liga a medição de rota pelo Google Maps. Não muda nenhum dado das pessoas. Para sozinha em 9.000 rotas por mês (o Google dá 10.000 sem cobrar).
P=economo-app; N=278440008432; R=us-central1; S=rota-app@$P.iam.gserviceaccount.com; C=$N-compute@developer.gserviceaccount.com; G="gcloud --quiet --project=$P"
erro() { echo; echo "=== DEU ERRO em: $1. Mande um print desta tela ==="; exit 1; }
# o Google às vezes demora uns segundos para reconhecer o que acabou de ser criado
tenta() { local n; for n in 1 2 3 4; do "$@" && return 0; [ $n = 4 ] || { echo "   O Google ainda está se preparando. Tentando de novo em 30 segundos…"; sleep 30; }; done; return 1; }
cd "$(dirname "$0")" || exit 1
echo "1 de 4: ligando o Google Maps no projeto (uns 2 minutos)"
tenta $G services enable routes.googleapis.com cloudfunctions.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com run.googleapis.com iam.googleapis.com firestore.googleapis.com || erro "ligar os serviços"
echo "2 de 4: dando as permissões"
$G iam service-accounts describe $S >/dev/null 2>&1 || { $G iam service-accounts create rota-app --display-name="Rota do Price City" || erro "criar a conta de serviço"; sleep 15; }
for r in roles/datastore.user roles/serviceusage.serviceUsageConsumer; do tenta $G projects add-iam-policy-binding $P --member=serviceAccount:$S --role=$r --condition=None --format=none || erro "dar as permissões"; done
tenta $G projects add-iam-policy-binding $P --member=serviceAccount:$C --role=roles/cloudbuild.builds.builder --condition=None --format=none || erro "dar acesso ao montador"
echo "3 de 4: montando (uns 4 minutos)"
tenta $G functions deploy rota --gen2 --region=$R --runtime=nodejs22 --source=funcoes --entry-point=rota --trigger-http --allow-unauthenticated --memory=256Mi --timeout=30s --max-instances=3 --run-service-account=$S --format=none || erro "montar"
echo "4 de 4: testando a rota de Araputanga até Reserva do Cabaçal"
for n in 1 2 3 4; do T=$(curl -s -m 40 -X POST -H "Content-Type: application/json" -d '{"teste":1}' "https://$R-$P.cloudfunctions.net/rota"); case "$T" in *'"pronto":true'*) echo "$T"; echo; echo "=== PRONTO: rota do Google Maps ligada ==="; exit 0;; esac; sleep 30; done
echo "$T" | head -c 600; erro "testar"
