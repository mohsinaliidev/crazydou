FROM python:3.11-slim

WORKDIR /app

# ffmpeg as a system-level fallback for PyAV's audio decoding — belt and
# braces given browsers send different container formats (webm/ogg)
# depending on the recording browser.
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Pre-download the model at build time so the first real request isn't
# slowed down by a runtime fetch from Hugging Face, and the container
# works even if the VPS's outbound network is briefly unavailable later.
ARG WHISPER_MODEL=base
ENV WHISPER_MODEL=${WHISPER_MODEL}
RUN python -c "from faster_whisper import WhisperModel; WhisperModel('${WHISPER_MODEL}', device='cpu', compute_type='int8')"

COPY app.py .

EXPOSE 5004
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "5004"]
