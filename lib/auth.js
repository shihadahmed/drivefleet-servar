let authInstance = null;

function getClientUrls() {
  return (process.env.CLIENT_URL || "http://localhost:3000")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
}

async function getAuth() {
  if (!authInstance) {
    const { betterAuth } = await import("better-auth");
    const { jwt } = await import("better-auth/plugins");
    const { mongodbAdapter } = await import("better-auth/adapters/mongodb");
    const { MongoClient } = await import("mongodb");

    const client = new MongoClient(process.env.MONGODB_URI);
    const db = client.db(process.env.DB_NAME || "drivefleet");

    const baseUrl = process.env.BETTER_AUTH_URL || "http://localhost:8080";
    const isProduction = baseUrl.startsWith("https://");

    authInstance = betterAuth({
      database: mongodbAdapter(db),
      baseURL: baseUrl,
      trustedOrigins: getClientUrls(),
      emailAndPassword: {
        enabled: true,
      },
      socialProviders: {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID || "",
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        },
      },
      plugins: [
        jwt({
          jwt: {
            expirationTime: "1d",
          },
        }),
      ],
      advanced: {
        cookiePrefix: "better-auth",
        useSecureCookies: isProduction,
        defaultCookieAttributes: {
          sameSite: isProduction ? "none" : "lax",
          secure: isProduction,
        },
      },
    });
  }
  return authInstance;
}

module.exports = { getAuth };
