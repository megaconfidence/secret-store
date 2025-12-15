# Python Containers with Cloudflare Secrets

This project demonstrates how to create two hello world Python containers that access secrets from the Cloudflare Secret Store using `startAndWaitForPorts`.

## Getting Started

### 1. Install Dependencies

First, install the required npm packages:

```bash
npm install
```

### 2. Create Secret Store

Create a secret store and add a secret to it:

```bash
# Create a new secret store named "demo"
npx wrangler secrets-store secret create demo --name SECRET_STORE_SECRET --scopes workers
```

When prompted, enter a secret value (e.g., "my-secret-value"). This secret will be passed to the containers.

### 3. Start Local Development Server

Start the local development server with:

```bash
npm run dev
```

You should see output indicating the server is running on `http://localhost:8787`.

### 4. Visit the Endpoint

Once the server is running, visit the launch endpoint in your browser or with curl:

```bash
# Using curl
curl http://localhost:8787/launch-with-secrets

# Or open in browser
# http://localhost:8787/launch-with-secrets
```

You should see a JSON response showing both containers launched successfully with their secrets:

```json
{
  "message": "Both containers launched successfully with secrets!",
  "containerOne": {
    "message": "Hello World from Python Container!",
    "instance_name": "container-one",
    "environment_variables": {
      "SECRET_STORE_SECRET": "my-secret-value",
      "ENV_VAR": "hello-from-worker-instance-one",
      "INSTANCE_NAME": "container-one"
    }
  },
  "containerTwo": {
    "message": "Hello World from Python Container!",
    "instance_name": "container-two",
    "environment_variables": {
      "SECRET_STORE_SECRET": "my-secret-value",
      "ENV_VAR": "hello-from-worker-instance-two",
      "INSTANCE_NAME": "container-two"
    }
  }
}
```

## How It Works

1. **Python Container**: A simple HTTP server that reads environment variables and returns them as JSON
2. **Dockerfile**: Uses Python 3.12-slim to run the hello world application
3. **Wrangler Config**: Configures the Secret Store binding to access secrets
4. **Worker**: The `/launch-with-secrets` endpoint:
   - Retrieves the secret from the Secret Store
   - Creates two container instances
   - Launches each with `startAndWaitForPorts()`, passing different environment variables per instance
   - Fetches and returns responses from both containers

## Project Structure

- `app.py` - Python hello world container application
- `Dockerfile` - Docker configuration for the Python container
- `src/index.ts` - Cloudflare Worker with the `/launch-with-secrets` endpoint
- `wrangler.jsonc` - Wrangler configuration with Secret Store binding

## Available Endpoints

- `GET /` - List all available endpoints
- `GET /launch-with-secrets` - Launch two containers with secrets from Secret Store
- `GET /container/<ID>` - Start a container for each ID
- `GET /lb` - Load balance requests over multiple containers
- `GET /singleton` - Get a single specific container instance

## Deploying To Production

```bash
npm run deploy
```

## Learn More

- [Containers Documentation](https://developers.cloudflare.com/containers/)
- [Cloudflare Secret Store](https://developers.cloudflare.com/secrets-store/integrations/workers/)
- [Container Class Documentation](https://github.com/cloudflare/containers)
