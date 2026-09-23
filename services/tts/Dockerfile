FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

RUN mkdir -p /voices
ARG VOICE=en_US-lessac-medium
ARG VOICE_QUALITY_DIR=en/en_US/lessac/medium
RUN curl -fL -o /voices/${VOICE}.onnx \
      "https://huggingface.co/rhasspy/piper-voices/resolve/main/${VOICE_QUALITY_DIR}/${VOICE}.onnx" && \
    curl -fL -o /voices/${VOICE}.onnx.json \
      "https://huggingface.co/rhasspy/piper-voices/resolve/main/${VOICE_QUALITY_DIR}/${VOICE}.onnx.json"

COPY app.py .

EXPOSE 5002
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "5002"]
