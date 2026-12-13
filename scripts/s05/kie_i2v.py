#!/usr/bin/env python3
"""Upload a local image to Kie.ai and generate an image-to-video clip via Seedance."""

import argparse
import json
import mimetypes
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def load_kie_key() -> str:
    key = os.environ.get("KIE_API_KEY", "").strip()
    if key:
        return key
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("KIE_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("KIE_API_KEY not found in environment or .env")


def get_credit(api_key: str) -> float:
    req = urllib.request.Request(
        "https://api.kie.ai/api/v1/chat/credit",
        headers={"Authorization": f"Bearer {api_key}"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        return float(data.get("data", 0))


def upload_file(api_key: str, file_path: Path) -> str:
    boundary = f"----KieBoundary{uuid.uuid4().hex}"
    mime_type = mimetypes.guess_type(file_path.name)[0] or "image/jpeg"
    file_bytes = file_path.read_bytes()

    parts = [
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="uploadPath"\r\n\r\n'
        f"images/lalisya-s05\r\n",
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="fileName"\r\n\r\n'
        f"{file_path.name}\r\n",
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{file_path.name}"\r\n'
        f"Content-Type: {mime_type}\r\n\r\n",
    ]
    body = (
        parts[0].encode("utf-8")
        + parts[1].encode("utf-8")
        + parts[2].encode("utf-8")
        + file_bytes
        + f"\r\n--{boundary}--\r\n".encode("utf-8")
    )

    req = urllib.request.Request(
        "https://kieai.redpandaai.co/api/file-stream-upload",
        data=body,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": f"multipart/form-data; boundary={boundary}",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        res = json.loads(resp.read().decode("utf-8"))
        if res.get("code") != 200 or not res.get("data", {}).get("downloadUrl"):
            raise RuntimeError(f"Upload failed: {res}")
        return str(res["data"]["downloadUrl"])


def create_task(api_key: str, model: str, image_url: str, prompt: str, duration: str, resolution: str) -> str:
    input_obj: dict[str, object] = {
        "prompt": prompt,
        "duration": duration,
        "resolution": resolution,
        "aspect_ratio": "9:16",
    }
    if "seedance-1.5" in model or "seedance-2" in model:
        input_obj["first_frame_url"] = image_url
        input_obj["aspect_ratio"] = "adaptive"
    else:
        input_obj["image_url"] = image_url

    payload = {
        "model": model,
        "input": input_obj,
    }
    req = urllib.request.Request(
        "https://api.kie.ai/api/v1/jobs/createTask",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        res = json.loads(resp.read().decode("utf-8"))
        if res.get("code") != 200 or not res.get("data", {}).get("taskId"):
            raise RuntimeError(f"createTask failed: {res}")
        return str(res["data"]["taskId"])


def poll_task(api_key: str, task_id: str, timeout_sec: int = 300) -> str:
    url = f"https://api.kie.ai/api/v1/jobs/recordInfo?taskId={urllib.parse.quote(task_id)}"
    start = time.time()
    while time.time() - start < timeout_sec:
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {api_key}"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            res = json.loads(resp.read().decode("utf-8"))
        data = res.get("data") or {}
        state = str(data.get("state", "")).lower()
        print(f"  [poll] taskId={task_id} state={state}")
        if state == "success":
            result_json = data.get("resultJson")
            if isinstance(result_json, str):
                result_json = json.loads(result_json)
            urls = (result_json or {}).get("resultUrls") or []
            if not urls:
                raise RuntimeError(f"Success but no resultUrls: {data}")
            return str(urls[0])
        if state in ("fail", "failed", "error"):
            raise RuntimeError(f"Task failed: {data.get('failMsg') or data}")
        time.sleep(5)
    raise TimeoutError(f"Task {task_id} timed out after {timeout_sec}s")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--image", required=True)
    parser.add_argument("--prompt", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--model", default="bytedance/v1-lite-image-to-video")
    parser.add_argument("--duration", default="5")
    parser.add_argument("--resolution", default="720p")
    args = parser.parse_args()

    out_path = Path(args.output)
    if out_path.exists() and out_path.stat().st_size > 10_000:
        print(f"Existing clip found at {out_path}. Skipping.")
        return 0

    api_key = load_kie_key()
    before_credit = get_credit(api_key)
    print(f"Credits before: {before_credit}")

    img_path = Path(args.image)
    print(f"Uploading {img_path}...")
    img_url = upload_file(api_key, img_path)
    print(f"Uploaded -> {img_url}")

    print(f"Creating task ({args.model}, {args.duration}s, {args.resolution})...")
    task_id = create_task(api_key, args.model, img_url, args.prompt, args.duration, args.resolution)
    print(f"Task created: {task_id}")

    video_url = poll_task(api_key, task_id, timeout_sec=360)
    print(f"Downloading video...")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(video_url, timeout=60) as resp:
        out_path.write_bytes(resp.read())

    after_credit = get_credit(api_key)
    print(f"Saved {out_path} ({out_path.stat().st_size} bytes). Credits after: {after_credit} (used: {before_credit - after_credit:.2f})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
