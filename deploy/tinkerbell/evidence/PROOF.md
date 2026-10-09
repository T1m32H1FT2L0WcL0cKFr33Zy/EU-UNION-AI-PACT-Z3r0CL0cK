# Tinkerbell Function-Proof Report

Overall: **OK**

| Step | OK | Detail | Artifact |
| --- | --- | --- | --- |
| hardware.json | yes | valid | hardware.json |
| template-ipxe.yaml | yes | valid | template-ipxe.yaml |
| template-rufio.yaml | yes | valid | template-rufio.yaml |
| machine.yaml | yes | valid | machine.yaml |
| docker-compose.yml | yes | valid | docker-compose.yml |
| tink-cli-dry-run | yes | tink hardware create -f deploy/tinkerbell/evidence/hardware.json; tink template create -P -t deploy/tinkerbell/evidence/template-ipxe.yaml; tink workflow create --hardware HARDWARE_ID --template-id TEMPLATE_ID; tink workflow list; tink hardware get --mac AA:BB:CC:DD:EE:FF |  |
| tool-docker | yes | /usr/bin/docker |  |
| tool-tink | yes | missing |  |
| tool-ipmitool | yes | missing |  |
| tool-kubectl | yes | missing |  |
| notify | yes | notification sent |  |
