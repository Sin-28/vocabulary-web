"""Local Graphify adapter for the reviewed SinVocab corpus."""
import argparse
import hashlib
import json
import subprocess
import re
from pathlib import Path
from tempfile import TemporaryDirectory

from graphify.analyze import god_nodes, surprising_connections
from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.export import to_html, to_json
from graphify.extract import extract
from graphify.report import generate

parser = argparse.ArgumentParser()
mode = parser.add_mutually_exclusive_group()
mode.add_argument("--check", action="store_true")
mode.add_argument("--full", action="store_true")
args = parser.parse_args()
root = Path.cwd()
out = Path("graphify-out")
out.mkdir(exist_ok=True)
files = Path("scripts/knowledge.inputs").read_text().splitlines()
# Never import a new file merely because Git can see it.
inventory = subprocess.check_output(
    ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"]
).decode().strip("\0").split("\0")
excluded = {"scripts/knowledge.inputs", "package-lock.json", "skills.lock.json",
            "poc/sample.jsonl", "poc/terms.txt", "docs/environment/ENVIRONMENT_REPORT.md",
            ".npmrc"}
# Reviewed synthetic browser captures are binary, never parser input.
excluded.update(str(path) for path in Path("docs/design/screens").glob("*.png"))
pending = [f for f in inventory if f not in files and f not in excluded
           and not f.startswith((".agents/", "prompts/", ".env"))]
if pending:
    raise SystemExit(f"Review {len(pending)} new file(s) against scripts/knowledge.inputs")
sensitive = re.compile(
    r"-----BEGIN [A-Z ]*PRIVATE KEY|(?:gh[pousr]_|github_pat_|AIza|AKIA|sk-proj-)[\w-]{16,}"
    r"|(?-i:/[U]sers/)[^/\s]+/|[\w.+-]+@[\w-]+\.[a-z]{2,}"
    r"|(?:password|client_secret|private_key|api_key|access_token|refresh_token|_authToken)"
    r"""["']?\s*[:=]\s*["']?[\w./+-]{10,}""", re.I)
digest = hashlib.sha256()
words = 0
for name in files:
    path = Path(name)
    if (path.resolve() != root / name or not path.is_file()
            or re.search(r"(^|/)(\.env|\.git/|graphify-out/|node_modules/|dist/)|"
                         r"credential|serviceaccount|adminsdk|secret|\.(pem|key|log)$", name, re.I)):
        raise SystemExit(f"Review input: {name}")
    body = path.read_text()
    if sensitive.search(body):
        raise SystemExit(f"Sensitive input blocked: {name}")
    words += len(body.split())
    digest.update(name.encode() + b"\0" + hashlib.sha256(body.encode()).digest())

outputs = ["graph.json", "GRAPH_REPORT.md", "graph.html"]


def verify(directory):
    graph = json.loads((directory / outputs[0]).read_text())
    nodes = graph["nodes"]
    edges = graph["links"]
    ids = {n["id"] for n in nodes}
    sources = {n.get("source_file") for n in nodes + edges} - {None, ""}
    if sources != set(files) or not edges or any(
            e[k] not in ids for e in edges for k in ("source", "target")):
        raise SystemExit(f"Invalid graph, review coverage: {sources ^ set(files)}")
    hashes = {}
    for name in outputs:
        data = (directory / name).read_bytes()
        if not data or sensitive.search(data.decode()):
            raise SystemExit(f"Review output: {name}")
        hashes[name] = hashlib.sha256(data).hexdigest()
    print(f"{len(files)} files, {len(nodes)} nodes, {len(edges)} edges")
    return {"inputs": digest.hexdigest(), **hashes}


stamp = out / "sinvocab.json"
if args.check:
    if not stamp.exists() or json.loads(stamp.read_text()) != verify(out):
        raise SystemExit("Missing or stale graph")
    print("OK")
    raise SystemExit

# Graphify parses code and Markdown. Keep unsupported formats as file references.
paths = [root / f for f in files if Path(f).suffix in
         {".md", ".py", ".sh", ".js", ".ts", ".tsx", ".mjs", ".css", ".html", ".json", ".yml"}]
raw = extract(paths, root=root, cache_root=root, parallel=False,
              refresh_paths=paths if args.full else None)
pages = {}
for node in raw["nodes"]:
    pages.setdefault(node["source_file"], node["id"])
for name in files:
    if name not in pages:
        pages[name] = "file_" + name
        raw["nodes"].append(dict(id=pages[name], label=name, source_file=name,
                                 file_type="document", node_kind="file"))

# Reviewed relations, separate from AST-derived imports and calls.
relations = [
    ("src/main.tsx", "loads", "src/Foundation.tsx"),
    ("src/main.tsx", "registers", "public/sw.js"),
    ("index.html", "links", "public/manifest.webmanifest"),
    ("public/manifest.webmanifest", "uses", "public/icon.svg"),
    ("tests/contracts.mjs", "tests", "firestore.rules"),
    ("tests/session.browser.ts", "tests", "src/Foundation.tsx"),
    ("docs/architecture/MODEL.md", "constrains", "src/model.ts"),
    ("src/repository.ts", "governed_by", "firestore.rules"),
    ("index.html", "loads", "src/main.tsx"),
    ("firebase.json", "configures", "firestore.rules"),
    ("tests/security.mjs", "tests_default_deny", "firestore.rules"),
    ("poc/security.mjs", "tests", "poc/model.rules"),
    (".github/workflows/ci.yml", "runs_scripts", "package.json"),
    ("docs/operations/CI_POLICY.md", "documents", ".github/workflows/ci.yml"),
    ("docs/project/PROJECT_BASELINE.md", "references", "Web_Structure.txt"),
    ("docs/project/REQUIREMENTS_REGISTER.md", "traces", "docs/project/REQUIREMENTS_TRACEABILITY.md"),
    ("docs/decisions/ADR-002.md", "design_basis", "docs/architecture/MODEL.md"),
    ("docs/decisions/P02_ADRS.md", "design_basis", "docs/architecture/P02.md"),
    ("docs/architecture/MODEL.md", "partial_poc", "poc/model.rules"),
    ("docs/architecture/P02.md", "local_poc", "poc/local.mjs"),
    ("docs/architecture/DICTIONARY.md", "api_poc", "poc/live.mjs"),
    ("tests/prototype.spec.ts", "tests_ui", "src/Prototype.tsx"),
    ("tests/domain.test.ts", "tests", "src/domain.ts"),
    ("scripts/knowledge.sh", "runs", "scripts/knowledge.py"),
]
for a, relation, b in relations:
    raw["edges"].append(dict(source=pages[a], target=pages[b], relation=relation,
                             confidence="INFERRED", source_file=a, weight=0.8))
# Preserve the product maturity of each topic in the searchable label.
for topic, label, sources in [
    ("shell", "React 실행 확인 화면 (P00)", ["src/App.tsx", "tests/render.test.tsx"]),
    ("auth", "Google 인증과 승인·역할 분리 (P04 기반 R01 C03)",
     ["docs/decisions/P02_ADRS.md", "docs/architecture/MODEL.md", "poc/security.mjs", "src/firebase.ts", "firestore.rules"]),
    ("words", "단어장과 영역별 단어 참조 (제안 ADR-004)",
     ["docs/architecture/MODEL.md", "docs/decisions/ADR-002.md", "poc/domain.mjs"]),
    ("study", "학습·복습과 개인 기록 (보류 C02 C04)",
     ["docs/project/REQUIREMENTS_REGISTER.md", "ROADMAP.md"]),
    ("offline", "PWA 신뢰 기기 7일 읽기 전용과 동기화 (설계 O01)",
     ["docs/architecture/P02.md", "docs/decisions/P02_ADRS.md", "poc/local.mjs"]),
    ("api", "Free Dictionary 및 한영 Wiktionary 검토 후 저장 (설계 D01)",
     ["docs/architecture/DICTIONARY.md", "poc/live.mjs", "poc/domain.mjs"]),
    ("hosting", "Firebase Hosting 구성과 GitHub 수동 검증 (배포 별도)",
     ["firebase.json", ".github/workflows/ci.yml", "ROADMAP.md"]),
]:
    key = "sinvocab_" + topic
    raw["nodes"].append(dict(id=key, label=label, file_type="document", source_file=sources[0]))
    for f in sources:
        raw["edges"].append(dict(source=key, target=pages[f], source_file=f,
                                 relation="related_poc" if f.startswith("poc/") else "references",
                                 confidence="INFERRED", weight=0.8))

G = build_from_json(raw, directed=True, dedup=False, root=root)
groups = cluster(G)
labels = {i: G.nodes[max(group, key=G.degree)]["label"] for i, group in groups.items()}
report = generate(G, groups, score_all(G, groups), labels, god_nodes(G),
                  surprising_connections(G, groups), dict(total_files=len(files), total_words=words),
                  dict(input=0, output=0), ".")
with TemporaryDirectory(dir=out) as tmp:
    stage = Path(tmp)
    to_json(G, groups, str(stage / outputs[0]), community_labels=labels)
    (stage / outputs[1]).write_text(report)
    to_html(G, groups, str(stage / outputs[2]), community_labels=labels)
    state = verify(stage)
    for name in outputs:
        (stage / name).replace(out / name)
    stamp.write_text(json.dumps(state))
