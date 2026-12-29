FROM python:3.13-slim

# Jalankan sebagai user non root UID 1000 sesuai standar Hugging Face Spaces
RUN useradd -m -u 1000 user

WORKDIR /app

ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    MPLBACKEND=module://matplotlib_inline.backend_inline \
    MPLCONFIGDIR=/tmp/matplotlib \
    IPYTHONDIR=/tmp/ipython \
    JUPYTER_RUNTIME_DIR=/tmp/jupyter-runtime \
    SOURCE_ROOT=/app/source \
    WEBSITE_ROOT=/app/source/website \
    SHARED_DIR=/app/source/website/shared \
    APP_DATA_DIR=/tmp/app-data \
    BACKEND_MODE=fastapi-cloud \
    PREWARM_KERNEL=true \
    PORT=7860

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt \
    && pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu

COPY --chown=user:user backend/app /app/app
COPY --chown=user:user source /app/source

RUN mkdir -p /tmp/app-data /tmp/matplotlib /tmp/ipython /tmp/jupyter-runtime \
    && chown -R user:user /app /tmp/app-data /tmp/matplotlib /tmp/ipython /tmp/jupyter-runtime

USER user

EXPOSE 7860

HEALTHCHECK --interval=30s --timeout=8s --start-period=25s --retries=3 \
  CMD curl -fsS http://127.0.0.1:7860/api/health || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860"]
