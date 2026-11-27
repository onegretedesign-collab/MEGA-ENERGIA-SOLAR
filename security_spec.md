# Security Specification — Mega Energia Solar (Firestore Rules)

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied for read and write.
2. **Owner Isolation**: All ERP & CRM collections (`clientes`, `locais_instalacao`, `orcamentos`, `contratos`, `instalacoes`, `fornecimentos_gastos`, `manutencoes`, `consumo_geracao`) require verified authentication (`request.auth != null && request.auth.token.email_verified == true`) and strict ownership (`resource.data.ownerId == request.auth.uid`) or bootstrapped verified admin (`onegretedesign@gmail.com`).
3. **Public Lead Write-Only**: Visitors on the institutional website may only `create` validated documents in `/leads_site/{leadId}` within strict field and byte-length bounds; public reads, updates, and deletes are strictly forbidden to prevent PII leakage.
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` cannot be altered after creation.
5. **Strict Keys & Volumetric Guards**: Every `create` verifies `keys().hasAll(...)` and `keys().hasOnly(...)`; every `update` verifies `isValid[Entity](incoming())` and `affectedKeys().hasOnly(...)`; every string checks `.size()`; every document ID matches `^[a-zA-Z0-9_\-]+$` and `.size() <= 128`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Yield PERMISSION_DENIED)
1. **Unauthenticated ERP Read**: `GET /clientes/cli-1` with `auth == null`.
2. **Unverified Admin Email Spoof**: `LIST /clientes` with `auth.token.email == "onegretedesign@gmail.com"` and `email_verified == false`.
3. **Cross-Tenant PII Leak**: `GET /clientes/cli-1` where `resource.data.ownerId != request.auth.uid` and caller is not admin.
4. **Identity Spoofing on Create**: `CREATE /orcamentos/orc-99` with `ownerId: "victim-uid"` different from `request.auth.uid`.
5. **Shadow / Ghost Field Injection**: `CREATE /clientes/cli-99` including unexpected field `isAdmin: true`.
6. **ID Poisoning**: `CREATE /clientes/` with a 500-character document ID containing special characters (`../admin`).
7. **Value Poisoning on Update**: `UPDATE /orcamentos/orc-1` changing `status` to `"Hackeado"` or `valorTotal` to a string.
8. **Immutable Field Tampering**: `UPDATE /contratos/ctr-1` attempting to modify `ownerId` or `createdAt`.
9. **Oversized String Exhaustion**: `CREATE /leads_site/lead-1` with a 5,000-character `mensagem` string.
10. **Public Lead PII Scraping**: `GET` or `LIST /leads_site` as an unauthenticated visitor or non-admin user.
11. **Invalid Kanban Stage Bounds**: `UPDATE /instalacoes/inst-1` setting `etapaIndex: 99` (outside 0..6).
12. **Negative Financial Manipulation**: `CREATE /fornecimentos_gastos/gas-1` with `valor: -5000`.
