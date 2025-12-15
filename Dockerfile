# syntax=docker/dockerfile:1

FROM python:3.12-slim

# Set working directory
WORKDIR /app

# Copy the Python application
COPY app.py .

# Expose port 8080
EXPOSE 8080

# Run the application
CMD ["python3", "app.py"]
