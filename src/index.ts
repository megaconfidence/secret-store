import { Container, getContainer, getRandom } from "@cloudflare/containers";
import { Hono } from "hono";

export class MyContainer extends Container<Env> {
	// Port the container listens on (default: 8080)
	defaultPort = 8080;
	// Time before container sleeps due to inactivity (default: 30s)
	sleepAfter = "2m";
	// Environment variables passed to the container
	envVars = {
		MESSAGE: "I was passed in via the container class!",
	};

	// Optional lifecycle hooks
	override onStart() {
		console.log("Container successfully started");
	}

	override onStop() {
		console.log("Container successfully shut down");
	}

	override onError(error: unknown) {
		console.log("Container error:", error);
	}
}

// Create Hono app with proper typing for Cloudflare Workers
const app = new Hono<{
	Bindings: Env;
}>();

// Home route with available endpoints
app.get("/", (c) => {
	return c.text(
		"Available endpoints:\n" +
			"GET /launch-with-secrets - Launch two containers with Cloudflare secrets\n" +
			"GET /container/<ID> - Start a container for each ID with a 2m timeout\n" +
			"GET /lb - Load balance requests over multiple containers\n" +
			"GET /error - Start a container that errors (demonstrates error handling)\n" +
			"GET /singleton - Get a single specific container instance",
	);
});

// Launch two hello world Python containers with secrets from Cloudflare Secret Store
app.get("/launch-with-secrets", async (c) => {
	try {
		// Get instances for two containers
		const instanceOne = c.env.MY_CONTAINER.getByName("container-one");
		const instanceTwo = c.env.MY_CONTAINER.getByName("container-two");

		// Get the secret from the Secret Store
		const secretStoreSecret = await c.env.SECRET_STORE.get();

		// Start first container with its own set of environment variables
		await instanceOne.startAndWaitForPorts({
			startOptions: {
				envVars: {
					ENV_VAR: String(c.env.ENV_VAR) + "-instance-one",
					SECRET_STORE_SECRET: secretStoreSecret || "SECRET_NOT_FOUND",
					INSTANCE_NAME: "container-one",
				},
			},
		});

		// Start second container with its own set of environment variables
		await instanceTwo.startAndWaitForPorts({
			startOptions: {
				envVars: {
					ENV_VAR: String(c.env.ENV_VAR) + "-instance-two",
					SECRET_STORE_SECRET: secretStoreSecret || "SECRET_NOT_FOUND",
					INSTANCE_NAME: "container-two",
				},
			},
		});

		// Fetch responses from both containers
		const responseOne = await instanceOne.fetch(new Request("http://localhost:8080/"));
		const responseTwo = await instanceTwo.fetch(new Request("http://localhost:8080/"));

		const dataOne = await responseOne.json();
		const dataTwo = await responseTwo.json();

		return c.json({
			message: "Both containers launched successfully with secrets!",
			containerOne: dataOne,
			containerTwo: dataTwo,
		});
	} catch (error) {
		console.error("Error launching containers:", error);
		return c.json(
			{
				error: "Failed to launch containers",
				details: error instanceof Error ? error.message : String(error),
			},
			500,
		);
	}
});

// Route requests to a specific container using the container ID
app.get("/container/:id", async (c) => {
	const id = c.req.param("id");
	const containerId = c.env.MY_CONTAINER.idFromName(`/container/${id}`);
	const container = c.env.MY_CONTAINER.get(containerId);
	return await container.fetch(c.req.raw);
});

// Demonstrate error handling - this route forces a panic in the container
app.get("/error", async (c) => {
	const container = getContainer(c.env.MY_CONTAINER, "error-test");
	return await container.fetch(c.req.raw);
});

// Load balance requests across multiple containers
app.get("/lb", async (c) => {
	const container = await getRandom(c.env.MY_CONTAINER, 3);
	return await container.fetch(c.req.raw);
});

// Get a single container instance (singleton pattern)
app.get("/singleton", async (c) => {
	const container = getContainer(c.env.MY_CONTAINER);
	return await container.fetch(c.req.raw);
});

export default app;
