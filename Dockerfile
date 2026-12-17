FROM python:3.14-slim

WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py script.js style.css ./
COPY assets ./assets
COPY js ./js
COPY templates ./templates
COPY tests ./tests

EXPOSE 8000
CMD ["python", "app.py"]
