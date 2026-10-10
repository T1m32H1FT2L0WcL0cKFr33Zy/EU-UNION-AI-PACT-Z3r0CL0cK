# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/src

WORKDIR /app

COPY pyproject.toml README.md ./
COPY src ./src
COPY research/datasets ./research/datasets
COPY deploy/open_banking_dashboard ./deploy/open_banking_dashboard

RUN pip install --no-cache-dir . \
    && adduser --disabled-password --gecos "" --uid 10001 appuser

USER appuser
EXPOSE 8000

CMD ["uvicorn", "finance.api:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers"]
