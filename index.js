const dns = require("node:dns");
dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require('express');
const dotenv = require("dotenv");
const { MongoClient, ServerApiVersion } = require('mongodb');
const cors = require('cors');
const helmet = require("helmet");
const { toNodeHandler } = require("better-auth/node");

dotenv.config();

const { auth } = require("./lib/auth");

const app = express();
const port = process.env.PORT || 8080;

app.use(helmet());

// CORS Configured for Better-Auth & Frontend Credentials
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Cookie"]
}));

// Better-Auth Express Route Handler
app.use("/api/auth", toNodeHandler(auth));

app.use(express.json());

const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    const db = client.db('drivefleet');
    
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");

  } catch (error) {
    console.error("MongoDB Connection Error:", error);
  }
}

run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('DriveFleet Server is Running...');
});

app.listen(port, () => {
  console.log(`DriveFleet server listening on port ${port}`);
});