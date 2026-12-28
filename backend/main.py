import json, os, subprocess, tempfile, uuid
from pathlib import Path
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse

ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / "engine" / ("dpi_engine.exe" if os.name == "nt" else "dpi_engine")
WORK = Path(tempfile.gettempdir()) / "dpi_web"
WORK.mkdir(exist_ok=True)
MAX_BYTES = 50 * 1024 * 1024
app = FastAPI(title="DPI Engine API")


def items(text: str):
    return [x.strip() for x in text.replace("\n", ",").split(",") if x.strip()]


@app.post("/api/analyze")
def analyze(file: UploadFile = File(...), block_ips: str = Form(""), block_apps: str = Form(""),
            block_domains: str = Form(""), lbs: int = Form(2, ge=1, le=8), fps: int = Form(2, ge=1, le=8)):
    if not ENGINE.exists():
        raise HTTPException(500, "Engine not built. Compile it first (see README).")
    data = file.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "File is larger than 50 MB.")
    if data[:4] not in (b"\xd4\xc3\xb2\xa1", b"\xa1\xb2\xc3\xd4"):
        raise HTTPException(400, "Not a .pcap file. In Wireshark, save as pcap, not pcapng.")
    job = uuid.uuid4().hex
    src, out, rep = (WORK / f"{job}{s}" for s in (".in.pcap", ".out.pcap", ".json"))
    src.write_bytes(data)
    cmd = [str(ENGINE), str(src), str(out), "--json", str(rep), "--lbs", str(lbs), "--fps", str(fps)]
    for flag, text in (("--block-ip", block_ips), ("--block-app", block_apps), ("--block-domain", block_domains)):
        for value in items(text):
            cmd += [flag, value]
    try:
        subprocess.run(cmd, check=True, capture_output=True, timeout=60)
        report = json.loads(rep.read_text())
    except (subprocess.SubprocessError, OSError, ValueError):
        raise HTTPException(422, "The engine could not process this capture.")
    finally:
        src.unlink(missing_ok=True)
        rep.unlink(missing_ok=True)
    return {"id": job, **report}


@app.get("/api/download/{job}")
def download(job: str):
    path = WORK / f"{job}.out.pcap"
    if len(job) != 32 or not job.isalnum() or not path.exists():
        raise HTTPException(404, "File not found.")
    return FileResponse(path, filename="filtered.pcap")
