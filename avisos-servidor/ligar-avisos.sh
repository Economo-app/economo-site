# Colar UMA vez no Cloud Shell (console.cloud.google.com, projeto economo-app). Pode repetir sem problema.
# Liga o "carteiro" dos avisos. Ele lê só a agenda de avisos e não muda nenhum dado das pessoas.
P=economo-app; N=278440008432; R=us-central1; S=avisos-app@$P.iam.gserviceaccount.com; C=$N-compute@developer.gserviceaccount.com; G="gcloud --quiet --project=$P"
erro() { echo; echo "=== DEU ERRO em: $1. Mande um print desta tela ==="; exit 1; }
# o Google às vezes demora uns segundos para reconhecer o que acabou de ser criado
tenta() { local n; for n in 1 2 3 4; do "$@" && return 0; [ $n = 4 ] || { echo "   O Google ainda está se preparando. Tentando de novo em 30 segundos…"; sleep 30; }; done; return 1; }
cd "$(dirname "$0")" || exit 1
echo "1 de 5: ligando os serviços do Google (uns 2 minutos)"
tenta $G services enable cloudfunctions.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com cloudscheduler.googleapis.com run.googleapis.com iam.googleapis.com compute.googleapis.com firestore.googleapis.com || erro "ligar os serviços"
echo "2 de 5: criando o carteiro"
$G iam service-accounts describe $S >/dev/null 2>&1 || { $G iam service-accounts create avisos-app --display-name="Avisos do Price City" || erro "criar o carteiro"; sleep 15; }
tenta $G projects add-iam-policy-binding $P --member=serviceAccount:$S --role=roles/datastore.user --condition=None --format=none || erro "dar acesso ao banco"
tenta $G projects add-iam-policy-binding $P --member=serviceAccount:$C --role=roles/cloudbuild.builds.builder --condition=None --format=none || erro "dar acesso ao montador"
echo "3 de 5: montando (uns 4 minutos)"
tenta $G functions deploy avisos --gen2 --region=$R --runtime=nodejs22 --source=funcoes --entry-point=avisos --trigger-http --no-allow-unauthenticated --memory=256Mi --timeout=300s --max-instances=1 --concurrency=1 --run-service-account=$S --format=none || erro "montar"
U=$($G functions describe avisos --gen2 --region=$R --format='value(serviceConfig.uri)'); [ -n "$U" ] || erro "achar o endereço"
echo "4 de 5: marcando 8h e 18h todos os dias"
tenta $G run services add-iam-policy-binding avisos --region=$R --member=serviceAccount:$S --role=roles/run.invoker --format=none || erro "dar acesso ao relógio"
J="--location=$R --uri=$U --http-method=POST --oidc-service-account-email=$S --oidc-token-audience=$U --attempt-deadline=320s --max-retry-attempts=0 --time-zone=America/Cuiaba --format=none"
if $G scheduler jobs describe avisos --location=$R >/dev/null 2>&1; then M=update; else M=create; fi
tenta $G scheduler jobs $M http avisos $J --schedule="0 8,18 * * *" || erro "marcar o relógio"
echo "5 de 5: testando"
for n in 1 2 3 4 5 6; do T=$(curl -s -m 300 -X POST -H "Content-Length: 0" -H "Authorization: Bearer $(gcloud auth print-identity-token)" "$U"); case "$T" in *'"pronto":true'*) echo "$T"; echo; echo "=== PRONTO: avisos ligados ==="; exit 0;; esac; sleep 20; done
echo "$T" | head -c 600; erro "testar"
