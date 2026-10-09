# Besu Dev Network — Universal Open Compliance Tech Stack

Lokales Hyperledger Besu Dev-Netzwerk für Tokenisierungstests mit
ERC-3643-konformen (T-REX) regulierten RWA-Tokens.

## Komponenten

| Service        | Image                        | Port | Zweck                          |
|----------------|------------------------------|------|--------------------------------|
| `besu-node`    | `hyperledger/besu:latest`    | 8545 | EVM-Node (Dev-Modus, Chain ID 1337) |
| `blockscout-db`| `postgres:15-alpine`         | 5432 | Datenbank für den Explorer     |
| `blockscout`   | `blockscout/blockscout:latest`| 4000 | Blockchain-Explorer            |

## Start

```bash
cd deploy/besu-dev-network
docker compose up -d
```

- **RPC-Endpunkt:** `http://localhost:8545` (Chain ID: 1337)
- **Explorer:** `http://localhost:4000`

## Smart Contract

`contracts/RegulatedRWAToken.sol` implementiert:

- **`SimpleIdentityRegistry`** — owner-gesteuerte KYC/AML-Registry
  (Compliance Gate). In Produktion: EUDI Wallet / vLEI / ERC-3643 On-Chain Identity.
- **`RegulatedRWAToken`** — ERC-3643-konformer RWA-Token mit:
  - Production ID Stack: `isin` (ISO 6166), `dti` (ISO 24165), `issuerLei` (ISO 17442)
  - **Compliance Gate Pattern:** `mint()` und `transfer()` prüfen KYC/AML von
    Sender und Empfänger. Bei Verstoß wird die Transaktion atomar abgebrochen
    (`revert` + `ComplianceRejected`-Event).

## Deployment via Foundry

```bash
forge init erc3643-rwa
cd erc3643-rwa
forge install OpenZeppelin/openzeppelin-contracts
# contracts/RegulatedRWAToken.sol aus diesem Repo kopieren
forge script script/DeployRWA.s.sol --rpc-url http://localhost:8545
```

## Hinweis

Der Dev-Modus (`--network=dev`) ist **nur für lokale Tests** gedacht. Für
Produktion ein konsensfähiges Netzwerk (IBFT 2.0 / QBFT) mit mehreren Nodes
verwenden.
