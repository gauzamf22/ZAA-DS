FROM python:3.13-slim

ARG ENABLE_TORCH_CUDA=false
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    MPLBACKEND=module://matplotlib_inline.backend_inline \
    SOURCE_ROOT=/workspace/belajar-data-science \
    APP_DATA_DIR=/workspace/app-data

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

# Bawaan ramping di bawah 2 GB: GPU RTX 4050 aktif untuk XGBoost/CatBoost/nvidia-smi + torch ringan.
# Set ENABLE_TORCH_CUDA=true saat build jika butuh PyTorch CUDA 12.6 penuh (~6 GB).
RUN if [ "$ENABLE_TORCH_CUDA" = "true" ]; then \
      pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cu126; \
    else \
      pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu; \
    fi

COPY app /app/app
COPY tests /app/tests
COPY pytest.ini /app/pytest.ini

EXPOSE 8000
HEALTHCHECK --interval=20s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8000/api/health || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
