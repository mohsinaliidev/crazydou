"""
Minimal HTTP wrapper around faster-whisper (https://github.com/SYSTRAN/faster-whisper)
— an open-source, CPU-efficient speech-to-text engine (CTranslate2 port of
OpenAI Whisper). POST /api/stt with a multipart audio file, JSON text back.
No external API, no API key.
"""

import os
import tempfile

from fastapi import FastAPI, File, HTTPException, UploadFile
from faster_whisper import WhisperModel

MODEL_SIZE = os.environ.get("WHISPER_MODEL", "base")
# int8 quantization: the CPU-friendly tradeoff — noticeably faster than
# float32 with a small, usually inaudible accuracy cost. Fine for short
# chat voice clips; not tuned for long-form transcription accuracy.
COMPUTE_TYPE = os.environ.get("WHISPER_COMPUTE_TYPE", "int8")

app = FastAPI(title="crazydou-stt")
_model: WhisperModel | None = None


def get_model() -> WhisperModel:
    global _model
    if _model is None:
        _model = WhisperModel(MODEL_SIZE, device="cpu", compute_type=COMPUTE_TYPE)
    return _model


@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_SIZE}


@app.post("/api/stt")
async def transcribe(audio: UploadFile = File(...)):
    data = await audio.read()
    if not data:
        raise HTTPException(status_code=422, detail="audio file is required")

    # faster-whisper decodes via PyAV, which needs a real file (or file-like
    # object with a name) to sniff the container format — browsers send
    # webm/ogg depending on MediaRecorder support, so a plain suffix-less
    # temp file would confuse format detection.
    suffix = os.path.splitext(audio.filename or "")[1] or ".webm"
    with tempfile.NamedTemporaryFile(suffix=suffix) as tmp:
        tmp.write(data)
        tmp.flush()

        # vad_filter drops non-speech before decoding — without it Whisper
        # invents text ("Thank you.", "you") for silence and background
        # noise, which in hands-free voice mode means phantom user turns.
        segments, info = get_model().transcribe(
            tmp.name,
            beam_size=1,
            vad_filter=True,
            vad_parameters={"min_silence_duration_ms": 500},
            condition_on_previous_text=False,
        )
        text = " ".join(segment.text.strip() for segment in segments).strip()

    return {"text": text, "language": info.language}
