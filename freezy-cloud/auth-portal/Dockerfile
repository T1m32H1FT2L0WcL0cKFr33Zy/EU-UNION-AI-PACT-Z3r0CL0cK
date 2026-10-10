# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
FROM python:3.12-slim
WORKDIR /app
COPY auth-portal/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY auth-portal/app.py .
COPY scripts/install.sh .
EXPOSE 8000
CMD ["python3", "app.py"]
