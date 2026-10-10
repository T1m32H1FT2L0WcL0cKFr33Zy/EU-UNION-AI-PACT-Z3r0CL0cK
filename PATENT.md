# PATENT & IP NOTICE — EU-UNION-AI-PACT / Z3r0CL0cK

> **Creation by Daniel Pohl. All rights reserved. Licensed under EUPL-1.2.**
>
> This document records the intellectual-property posture of the repository.
> It is a notice, not a grant: the operative licence is the
> [European Union Public Licence v. 1.2 (EUPL-1.2)](./LICENSE).

---

## 1. Creation & Ownership

- **Author / Original Licensor:** Daniel Pohl
- **Repository:** `EU-UNION-AI-PACT / Z3r0CL0cK`
- **Licence:** EUPL-1.2 (see [`LICENSE`](./LICENSE))
- **Copyright:** © 2026 Daniel Pohl

The Original Work — the source code, documentation, research artefacts,
provenance manifests, and tooling in this repository — is created by Daniel
Pohl and is distributed under the EUPL-1.2. By contributing, each Contributor
warrants that they own or are licensed to the modifications they bring, and
grants a licence to those contributions under the same terms (EUPL-1.2,
Article 6 — Chain of Authorship).

## 2. Patent Grant

EUPL-1.2, Article 2, includes a **royalty-free, non-exclusive patent grant**:
the Licensor grants the Licensee usage rights to any patents held by the
Licensor, to the extent necessary to make use of the rights granted on the Work
under this Licence.

No additional patent licence is granted beyond what the EUPL-1.2 provides.

## 3. Protected Components

The following components are the **governance core** of the system. They are
protected by the integrity tooling (anchor check, provenance manifest,
health-check quality gate) and are designated as protected paths in
[`CODEOWNERS`](./.github/CODEOWNERS). Changes to these components require
explicit review.

| Component | Path | Role |
| --- | --- | --- |
| System Constitution | `SYSTEM_CONSTITUTION.md` | Top-level governance charter |
| Deep-Research SOP | `SOP_DEEP_RESEARCH.md` | Research operating procedure |
| Compliance engine | `src/compliance/` | EU AI Act / compliance checks |
| Mesh control plane | `src/mesh/` | Agent mesh, identity, policy |
| Provenance tooling | `tools/provenance.py` | Merkle provenance manifest |
| Anchor check | `tools/anchor_check.py` | Protected-path integrity anchor |
| Health check | `tools/health_check.py` | 8-check quality gate |
| Production ID | `PRODUCTION_ID.json` | Immutable production identity |

## 4. Third-Party Components

All third-party dependencies are declared in [`pyproject.toml`](./pyproject.toml)
and are captured in the machine-readable
[CycloneDX SBOM](./sbom.json). Each dependency is governed by its own licence;
the SBOM records the licence identifier for every component.

## 5. Trademarks

The EUPL-1.2 does not grant permission to use the trade names, trademarks, or
service marks of the Licensor, except as required for reasonable and customary
use in describing the origin of the Work (EUPL-1.2, Article 5 — Legal
Protection).

## 6. Disclaimer

The Work is provided under the EUPL-1.2 on an **"as is" basis**, without
warranties of any kind, and without liability except as expressly provided in
the Licence (EUPL-1.2, Articles 7 & 8).

---

*This notice is part of the repository documentation. The binding legal terms
are those of the EUPL-1.2 as published in [`LICENSE`](./LICENSE).*
