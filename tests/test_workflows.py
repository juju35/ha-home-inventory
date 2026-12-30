"""Check repository permissions and release invariants without running a release."""

import re
from pathlib import Path

import yaml


def test_workflow_access():
    """Only publication jobs may write, and they never run repository code."""
    for path in Path(".github/workflows").glob("*.yml"):
        workflow = yaml.safe_load(path.read_text())
        for name, job in workflow["jobs"].items():
            permissions = job.get("permissions", workflow.get("permissions", {}))
            steps = job.get("steps", [])
            for step in steps:
                action = step.get("uses", "")
                if action and not action.startswith("./"):
                    assert re.search(r"@[a-f0-9]{40}$", action), (path, name, action)
                if action.startswith("actions/checkout@"):
                    if path.stem == "screenshots" and name == "commit":
                        assert "app-token" in step["with"]["token"]
                    else:
                        assert step["with"]["persist-credentials"] is False, (path, name)
                    assert permissions["contents"] == "read"
            if permissions.get("contents") == "write":
                assert not any("checkout@" in step.get("uses", "") for step in steps)
                assert not any(".github/scripts/" in step.get("run", "") for step in steps)


def test_card_release_contract():
    """Validate all version locations before packaging, including the Python constant."""
    for workflow in ("validate", "release"):
        source = Path(f".github/workflows/{workflow}.yml").read_text()
        for marker in ("manifest.json", "VERSION: Final", "HOME_INVENTORY_CARD_VERSION"):
            assert marker in source
