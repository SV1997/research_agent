FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY prisma_schema ./prisma_schema
COPY package.json .

EXPOSE 8000

CMD ["sh", "-c", "prisma generate && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
