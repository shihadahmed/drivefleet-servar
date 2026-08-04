import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

export async function GET() {
  try {
    const client = new MongoClient(process.env.AUTH_DB_URI || "");
    await client.connect();
    
    const db = client.db("drivefleet");
    const brands = await db.collection("brands").find({}).toArray();

    return NextResponse.json({ success: true, data: brands });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}