#!/usr/bin/env python3
"""Local web page for the clipper: python app.py, then open http://127.0.0.1:5050"""
import re
import threading
import uuid
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict

from flask import Flask, abort, jsonify, render_template, request, send_from_directory

from clipper import HERE, make_clips

app = Flask(__name__)
OUTPUT = HERE / "output"
jobs, lock = {}, threading.Lock()
pool = ThreadPoolExecutor(max_workers=1)   # one at a time: rendering uses the whole CPU


def work(job_id, **options):
    def update(**kw):
        with lock:
            jobs[job_id].update(kw)
    try:
        clips = make_clips(out_dir=OUTPUT / job_id, progress=lambda m: update(step=m), **options)
        update(state="done", clips=[asdict(c) for c in clips])
    except Exception as e:
        app.logger.exception("job failed")
        update(state="error", step=re.sub(r"\x1b\[[0-9;]*m", "", str(e)))


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/api/jobs")
def create():
    d = request.get_json()      # JSON only, so other websites cannot post here
    link = str(d.get("link", "")).strip()
    if not re.match(r"https?://\S+$", link, re.I):
        return jsonify(error="Paste a full link starting with https://"), 400
    try:
        count, length = int(d.get("clips", 3)), int(d.get("length", 30))
    except (TypeError, ValueError):
        return jsonify(error="Clips and length must be numbers."), 400
    if not (1 <= count <= 10 and 10 <= length <= 90):
        return jsonify(error="Choose 1-10 clips of 10-90 seconds."), 400
    job_id = uuid.uuid4().hex
    with lock:
        jobs[job_id] = {"state": "running", "step": "Waiting to start", "clips": []}
    pool.submit(work, job_id, link=link, count=count, length=length,
                headline=str(d.get("headline", ""))[:80])
    return jsonify(id=job_id), 202


@app.get("/api/jobs/<job_id>")
def status(job_id):
    with lock:
        return jsonify(jobs.get(job_id) or abort(404))


@app.get("/clips/<job_id>/<name>")
def clip(job_id, name):
    if job_id not in jobs:
        abort(404)
    return send_from_directory(OUTPUT / job_id, name, as_attachment="download" in request.args)


if __name__ == "__main__":
    app.run("127.0.0.1", 5050)
