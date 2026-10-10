# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tests for the tinkerbell_proof package."""

from __future__ import annotations

import json
import socket
import subprocess
import threading
from pathlib import Path

import httpx
import pytest
import yaml

from tinkerbell_proof.diagnostics import BmcDiagnostics
from tinkerbell_proof.generators import (
    docker_compose,
    hardware_definition,
    ipxe_template,
    machine_manifest,
    rufio_reboot_template,
    to_json,
    to_yaml,
)
from tinkerbell_proof.models import BmcConfig, HardwareSpec, ImageSpec, NetworkConfig
from tinkerbell_proof.notify import (
    FileNotifier,
    MultiNotifier,
    Notification,
    WebhookNotifier,
    notifier_from_env,
)
from tinkerbell_proof.proof import run_proof
from tinkerbell_proof.tink_cli import TinkClient

MAC = "AA:BB:CC:DD:EE:FF"
IP = "192.168.1.50"


def spec(bmc: BmcConfig | None = None) -> HardwareSpec:
    return HardwareSpec(mac=MAC, ip=IP, bmc=bmc)


def bmc() -> BmcConfig:
    return BmcConfig(
        ip="192.168.1.200", mac="AA:BB:CC:DD:EE:FE", username="admin", password="s3cret"
    )


def image() -> ImageSpec:
    return ImageSpec(url="http://192.168.1.100/ubuntu-autoinstall.raw.gz")


# --- models ---------------------------------------------------------------


def test_bad_mac_raises():
    with pytest.raises(ValueError):
        HardwareSpec(mac="not-a-mac", ip=IP)


def test_bad_ip_raises():
    with pytest.raises(ValueError):
        HardwareSpec(mac=MAC, ip="999.1.1.1")


def test_bad_bmc_mac_raises():
    with pytest.raises(ValueError):
        BmcConfig(ip="192.168.1.200", mac="ZZ", username="u", password="p")


def test_bad_netmask_raises():
    with pytest.raises(ValueError):
        NetworkConfig(netmask="bogus")


def test_defaults():
    s = HardwareSpec(mac=MAC, ip=IP)
    assert s.facility_code == "onprem"
    assert s.tinkerbell_ip == "192.168.1.100"
    assert s.network.dns == ("1.1.1.1", "8.8.8.8")
    assert s.bmc is None


# --- hardware definition ---------------------------------------------------


def test_hardware_definition_without_bmc():
    hw = hardware_definition(spec())
    md = hw["device"]["metadata"]
    assert "bmc" not in md
    assert md["ipxe"]["url"] == "http://192.168.1.100/boot.ipxe"
    assert md["interfaces"][0]["dhcp"]["mac"] == MAC


def test_hardware_definition_with_bmc():
    hw = hardware_definition(spec(bmc=bmc()))
    b = hw["device"]["metadata"]["bmc"]
    assert b == {
        "ip": "192.168.1.200",
        "mac": "AA:BB:CC:DD:EE:FE",
        "username": "admin",
        "password": "s3cret",
    }


# --- templates -------------------------------------------------------------


def test_ipxe_template():
    tpl = ipxe_template(spec(), image())
    actions = tpl["tasks"][0]["actions"]
    assert len(actions) == 1
    assert actions[0]["image"] == "quay.io/tinkerbell-actions/image2disk:v1.0.0"
    env = actions[0]["environment"]
    assert env == {
        "DEST_DISK": "/dev/sda",
        "IMG_URL": "http://192.168.1.100/ubuntu-autoinstall.raw.gz",
        "COMPRESSED": "true",
    }
    assert tpl["global_timeout"] == 3600


def test_ipxe_template_env_strings():
    tpl = ipxe_template(spec(), ImageSpec(url="http://x/img", compressed=False))
    env = tpl["tasks"][0]["actions"][0]["environment"]
    assert env["COMPRESSED"] == "false"
    assert all(isinstance(v, str) for v in env.values())


def test_rufio_template():
    tpl = rufio_reboot_template(spec(), image())
    actions = tpl["tasks"][0]["actions"]
    assert len(actions) == 4
    assert [a["name"] for a in actions] == [
        "power-off",
        "set-boot-device",
        "power-on",
        "stream-os-image",
    ]
    assert actions[0]["image"] == "quay.io/tinkerbell-actions/rufio:v1.0.0"
    assert actions[1]["environment"]["ACTION"] == "pxe"
    assert actions[3]["image"] == "quay.io/tinkerbell-actions/image2disk:v1.0.0"


# --- machine manifest -------------------------------------------------------


def test_machine_manifest_with_cipher_suite():
    m = machine_manifest("srv", bmc(), "auth-secret", cipher_suite=3)
    conn = m["spec"]["connection"]
    assert m["apiVersion"] == "bmc.tinkerbell.org/v1alpha1"
    assert m["kind"] == "Machine"
    assert conn["providerOptions"]["ipmitool"] == {"port": 623, "cipherSuite": 3}
    assert conn["insecureTLS"] is True


def test_machine_manifest_without_cipher_suite():
    m = machine_manifest("srv", bmc(), "auth-secret")
    assert "providerOptions" not in m["spec"]["connection"]


# --- docker compose ---------------------------------------------------------


def test_docker_compose_services():
    c = docker_compose("192.168.1.100", "pw")
    assert set(c["services"]) == {"postgres", "tink-server", "tink-controller", "boots", "rufio"}
    assert "version" not in c
    assert "password123" not in to_yaml(c)
    assert "password123" not in to_json(c)


def test_docker_compose_no_rufio():
    c = docker_compose("192.168.1.100", "pw", with_rufio=False)
    assert "rufio" not in c["services"]


def test_docker_compose_password_used():
    c = docker_compose("192.168.1.100", "hunter2")
    assert c["services"]["postgres"]["environment"]["POSTGRES_PASSWORD"] == "hunter2"
    assert "DB_PASSWORD=hunter2" in c["services"]["tink-server"]["environment"]


# --- tink cli ---------------------------------------------------------------


def test_tink_client_dry_run_argv():
    client = TinkClient(dry_run=True)
    r = client.hardware_create("hardware.json")
    assert r.argv == ["tink", "hardware", "create", "-f", "hardware.json"]
    assert not r.executed and r.returncode == 0

    r = client.template_create("template.yaml")
    assert r.argv == ["tink", "template", "create", "-P", "-t", "template.yaml"]

    r = client.workflow_create("HW1", "TPL1")
    assert r.argv == [
        "tink",
        "workflow",
        "create",
        "--hardware",
        "HW1",
        "--template-id",
        "TPL1",
    ]

    assert client.workflow_list().argv == ["tink", "workflow", "list"]
    assert client.hardware_get(MAC).argv == ["tink", "hardware", "get", "--mac", MAC]


def test_tink_client_executes_with_runner():
    calls = []

    def fake(argv, **kw):
        calls.append(argv)
        return subprocess.CompletedProcess(argv, 0, "out", "")

    client = TinkClient(runner=fake)
    r = client.workflow_list()
    assert r.executed and r.stdout == "out"
    assert calls == [["tink", "workflow", "list"]]


# --- diagnostics ------------------------------------------------------------


def _fake_runner_factory(rc=0, out="", err=""):
    def fake(argv, **kw):
        fake.calls.append(argv)  # type: ignore[attr-defined]
        return subprocess.CompletedProcess(argv, rc, out, err)

    fake.calls = []  # type: ignore[attr-defined]
    return fake


def test_ping_success():
    fake = _fake_runner_factory(0)
    r = BmcDiagnostics(runner=fake).ping("10.0.0.1")
    assert r.ok and r.check == "ping"
    assert fake.calls == [["ping", "-c", "3", "-W", "2", "10.0.0.1"]]  # type: ignore[attr-defined]


def test_ping_failure():
    r = BmcDiagnostics(runner=_fake_runner_factory(1, err="unreachable")).ping("10.0.0.1")
    assert not r.ok and "unreachable" in r.detail


def test_ipmi_skipped_without_ipmitool(monkeypatch):
    import shutil

    monkeypatch.setattr(shutil, "which", lambda tool: None)
    r = BmcDiagnostics().ipmi_power_status("10.0.0.1", "u", "p")
    assert r.skipped and r.ok


def test_ipmi_runs_with_tool(monkeypatch):
    import shutil

    monkeypatch.setattr(shutil, "which", lambda tool: "/usr/sbin/ipmitool")
    fake = _fake_runner_factory(0, out="Chassis Power is on")
    r = BmcDiagnostics(runner=fake).ipmi_power_status("10.0.0.1", "u", "pw")
    assert r.ok and "Power is on" in r.detail
    argv = fake.calls[0]  # type: ignore[attr-defined]
    assert argv[:4] == ["ipmitool", "-I", "lanplus", "-H"]


def test_port_open_and_closed():
    listener = socket.socket()
    listener.bind(("127.0.0.1", 0))
    listener.listen(1)
    port = listener.getsockname()[1]

    def accept():
        listener.accept()

    t = threading.Thread(target=accept, daemon=True)
    t.start()
    d = BmcDiagnostics()
    assert d.port_open("127.0.0.1", port).ok
    listener.close()

    closed = socket.socket()
    closed.bind(("127.0.0.1", 0))
    closed_port = closed.getsockname()[1]
    closed.close()
    assert not d.port_open("127.0.0.1", closed_port).ok


def test_run_all_without_credentials_skips_ipmi():
    d = BmcDiagnostics(runner=_fake_runner_factory(0))
    results = d.run_all("127.0.0.1")
    assert [r.check for r in results] == ["ping", "port-623", "port-443", "ipmi-power-status"]
    assert results[-1].skipped


# --- notify -----------------------------------------------------------------


def note() -> Notification:
    return Notification(level="info", title="t", message="m", context={"k": 1})


def test_file_notifier_writes_jsonl(tmp_path: Path):
    path = tmp_path / "n" / "events.jsonl"
    n = FileNotifier(path)
    assert n.send(note())
    assert n.send(note())
    lines = path.read_text().strip().split("\n")
    assert len(lines) == 2
    assert json.loads(lines[0])["title"] == "t"


def test_webhook_notifier_success():
    def handler(request: httpx.Request) -> httpx.Response:
        assert json.loads(request.content)["title"] == "t"
        return httpx.Response(200)

    client = httpx.Client(transport=httpx.MockTransport(handler))
    assert WebhookNotifier("http://x/hook", client=client).send(note())


def test_webhook_notifier_failure_returns_false():
    client = httpx.Client(transport=httpx.MockTransport(lambda request: httpx.Response(500)))
    assert not WebhookNotifier("http://x/hook", client=client).send(note())


def test_multi_notifier():
    class Rec:
        def __init__(self):
            self.count = 0

        def send(self, n):
            self.count += 1
            return True

    a, b = Rec(), Rec()
    assert MultiNotifier([a, b]).send(note())
    assert a.count == b.count == 1


def test_notifier_from_env(monkeypatch, tmp_path):
    monkeypatch.setenv("TINKERBELL_NOTIFY_FILE", str(tmp_path / "e.jsonl"))
    monkeypatch.delenv("TINKERBELL_NOTIFY_WEBHOOK", raising=False)
    n = notifier_from_env()
    assert n.send(note())
    assert (tmp_path / "e.jsonl").exists()


# --- proof ------------------------------------------------------------------


def test_run_proof_end_to_end(tmp_path: Path):
    out = tmp_path / "evidence"
    report = run_proof(out, spec(), image(), "pw", notifier=FileNotifier(tmp_path / "n.jsonl"))
    assert report.ok
    for name in (
        "hardware.json",
        "template-ipxe.yaml",
        "template-rufio.yaml",
        "machine.yaml",
        "docker-compose.yml",
        "PROOF.md",
        "proof.json",
    ):
        assert (out / name).exists(), name
    md = (out / "PROOF.md").read_text()
    assert "| Step |" in md and "OK" in md
    data = json.loads((out / "proof.json").read_text())
    assert data["ok"] is True
    yaml.safe_load((out / "docker-compose.yml").read_text())
