let authInstance = null;

async function getAuth() {
  if (!authInstance) {
    const { betterAuth } = await import("better-auth");
    const { mongodbAdapter } = await import("better-auth/adapters/mongodb");
    const { MongoClient } = await import("mongodb");
    
    const client = new MongoClient(process.env.MONGODB_URI);
    const db = client.db(process.env.DB_NAME || "drivefleet");

    authInstance = betterAuth({
      database: mongodbAdapter(db),
      baseURL: process.env.BETTER_AUTH_URL || "http://localhost:8080",
      trustedOrigins: [process.env.CLIENT_URL || "http://localhost:3000"],
      emailAndPassword: {
        enabled: true,
      },
    });
  }
  return authInstance;
}

module.exports = { getAuth };