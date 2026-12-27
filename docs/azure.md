# Docker deployment on Azure

The game stays peer to peer. The container serves the page and runs PeerServer for signaling over HTTPS/WebSocket. Player state travels over browser WebRTC data channels. TURN relays traffic only when two browsers cannot establish a direct path. The game supports at most ten players in a city.

## What changed

- `Dockerfile` builds the existing single-page website and runs `website/server.mjs` on port 8080.
- `website/web.js` connects to that server's `/peerjs` endpoint instead of the public PeerJS Cloud server.
- `/api/ice` provides short-lived TURN credentials. The TURN key stays on the server.
- `/healthz` is available for container health checks.

Run locally after `cd website && npm ci && npm run build && npm start`, then open `http://localhost:8080`. Without TURN settings, this uses direct WebRTC with public STUN and is suitable for a local check. To test the production Docker image, run `docker build -t bbq-city .` at the repository root, then `docker run --rm -p 8080:8080 bbq-city`.

## TURN is required for dependable multiplayer

PeerServer does not carry game traffic. Direct peer connections can fail across symmetric NATs and restrictive firewalls, so production needs a TURN relay. Azure Container Apps accepts HTTPS and WebSocket ingress, but not inbound UDP; put TURN on a separate Azure VM or use a managed TURN service. Ordinary connections remain direct, so TURN bandwidth is used only when needed. A TURN/TLS endpoint on port 443 improves reachability on restrictive networks.

Choose one option:

### Azure VM with coturn

1. Create a Linux VM with a static public IP. In its network security group, allow inbound TCP and UDP 3478 and UDP 49152–49251. Restrict SSH to your IP. Install Docker Engine and Compose on the VM.
2. Copy `turn/compose.yaml` and `turn/.env.example` to the VM. Rename the example to `.env` and set the VM's public and private IPs, a realm, and a strong random `TURN_SHARED_SECRET` (for example, generate one with `openssl rand -hex 32`). Keep `.env` private.
3. On the VM, run `docker compose up -d` in the `turn/` directory. Coturn uses host networking so its UDP relay port range is available without thousands of Docker port mappings.
4. Give the same shared secret to the game Container App as a secret. Set `TURN_URLS` to `turn:YOUR_VM_PUBLIC_IP:3478?transport=udp,turn:YOUR_VM_PUBLIC_IP:3478?transport=tcp` and `TURN_SHARED_SECRET` to that secret. Add TURN/TLS on port 443 with a certificate if players use networks that block 3478.

Coturn's REST credential mode validates the temporary HMAC credentials issued by `/api/ice`. The example relay exposes 100 UDP relay ports; increase that range and its NSG rule if usage grows. Protect and monitor the VM, and pin the coturn image tag after validating an image version for production.

### Managed TURN

The app also supports Cloudflare Realtime TURN. Create a TURN key and put its key ID and secret into Container App secrets named `cf-turn-key-id` and `cf-turn-key-secret`. Set `CF_TURN_KEY_ID=secretref:cf-turn-key-id` and `CF_TURN_KEY_SECRET=secretref:cf-turn-key-secret`. The app requests 24-hour credentials from Cloudflare and passes only those temporary credentials to browsers. This option provides TURN/TLS on port 443 without operating a VM. It is a separate service with usage charges.

Do not set both TURN methods for one deployment. If both are present, the Cloudflare settings take precedence.

## Deploy the game container

This subscription's policy blocked `eastus`. The app is deployed in `westus2`, one of its allowed regions. Check the allowed regions in your own subscription before choosing a location; the resource group's metadata location does not determine where its resources must run.

Azure for Students also blocked ACR Tasks, so `az containerapp up --source .` could not build the image in Azure. Build the Linux AMD64 image locally with Docker, then push it to Azure Container Registry:

```sh
az login
az extension add --name containerapp --upgrade
az acr login --name ca56e269aa93acr
docker buildx build --platform linux/amd64 --load \
  -t ca56e269aa93acr.azurecr.io/bbq-city:20261227-1 .
docker push ca56e269aa93acr.azurecr.io/bbq-city:20261227-1
```

The current Container App is already configured to pull from this registry. For later releases, use a new image tag and run:

```sh
az containerapp update --name bbq-city --resource-group bbq-city-rg \
  --image ca56e269aa93acr.azurecr.io/bbq-city:YOUR_NEW_TAG
```

For a fresh Container App, supply ACR token credentials at creation with `az containerapp create --registry-server`, `--registry-username`, and `--registry-password`. The Express environment used here does not support system-assigned identity for ACR pulls. Do not paste the ACR password into a tracked file. The live app is at [BBQ City on Azure](https://bbq-city.livelyocean-3e738a14.westus2.azurecontainerapps.io/).

Keep exactly one replica: PeerServer's peer registry is in memory, so two replicas would split players across separate registries. A deployment restarts signaling and may interrupt active rooms; avoid updating during a live session.

Store the TURN secret in **Container App → Secrets** in the Azure portal (or in Key Vault with a secret reference). Then attach it to the app. For the coturn VM example:

```sh
az containerapp update \
  --name bbq-city --resource-group bbq-city-rg \
  --set-env-vars \
  'TURN_URLS=turn:YOUR_VM_PUBLIC_IP:3478?transport=udp,turn:YOUR_VM_PUBLIC_IP:3478?transport=tcp' \
  'TURN_SHARED_SECRET=secretref:turn-shared-secret' \
  'REQUIRE_TURN=true'
```

For managed TURN, set the two Cloudflare secret references instead of the coturn variables. Setting `REQUIRE_TURN=true` makes the app refuse to start if neither TURN method is configured. The initial deployment can run in direct-only mode while you finish the secret setup; do not treat that stage as production ready.

## Verify before inviting players

1. Open `https://YOUR_APP_FQDN/healthz` and check for `ok`.
2. Open `https://YOUR_APP_FQDN/api/ice`. It should list at least one `turn:` or `turns:` URL with a temporary username and credential. Do not share that response.
3. Join the same city code in two browsers on different networks. Both HUDs should show `2 of 10 players`, and movement should appear for the other player.
4. Repeat with `?relayOnly=1` on both game URLs and a new city code. That forces a TURN connection for this check. Remove the query afterward so normal play prefers direct P2P.
5. Check the browser's WebRTC diagnostics for the selected candidate pair: `host` or `srflx` means direct, `relay` means TURN. Confirm the usual path is direct and the forced relay check succeeds.

The deployed app currently returns STUN only from `/api/ice`. Its health endpoint, PeerServer ID endpoint, and public WebSocket signaling route have been checked. Cross-network WebRTC and TURN fallback still need the two-network tests above after TURN is configured.

## References

- [Azure Container Apps ingress and WebSocket support](https://learn.microsoft.com/azure/container-apps/ingress-overview)
- [Container Apps Express capabilities](https://learn.microsoft.com/azure/container-apps/express-faq)
- [PeerServer production guidance](https://peerjs.com/server/getting-started)
- [Coturn REST credentials](https://github.com/coturn/coturn/blob/master/README.turnserver)
- [Cloudflare TURN credentials](https://developers.cloudflare.com/realtime/turn/generate-credentials/)
