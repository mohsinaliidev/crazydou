"""
Minimal HTTP wrapper around Piper (https://github.com/rhasspy/piper) —
an open-source, CPU-fast neural TTS engine. Matches the exact contract
TTSProvider (src/lib/ai/tts-provider.ts) already expects: POST /api/tts
with {text, voice?}, raw WAV bytes back. No external API, no API key.
"""

import io
import os
import wave
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel
from piper import PiperVoice

VOICE_DIR = Path(os.environ.get("PIPER_VOICE_DIR", "/voices"))
DEFAULT_VOICE = os.environ.get("PIPER_DEFAULT_VOICE", "en_US-lessac-medium")

app = FastAPI(title="crazydou-tts")
_voices: dict[str, PiperVoice] = {}


def get_voice(name: str) -> PiperVoice:
    if name not in _voices:
        model_path = VOICE_DIR / f"{name}.onnx"
        if not model_path.exists():
            raise HTTPException(status_code=422, detail=f"Unknown voice: {name}")
        _voices[name] = PiperVoice.load(str(model_path))
    return _voices[name]


class TTSRequest(BaseModel):
    text: str
    voice: str | None = None


@app.get("/health")
def health():
    return {"status": "ok", "default_voice": DEFAULT_VOICE}


@app.post("/api/tts")
def synthesize(req: TTSRequest):
    if not req.text.strip():
        raise HTTPException(status_code=422, detail="text is required")

    voice = get_voice(req.voice or DEFAULT_VOICE)

    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav_file:
        voice.synthesize_wav(req.text, wav_file)

    return Response(content=buffer.getvalue(), media_type="audio/wav")
