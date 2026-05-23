import { MongoClient } from "mongodb";
import { env } from "../config/env.js";

let client;
let db;

export async function connectDatabase() {
  client = new MongoClient(env.databaseUrl, {
    ignoreUndefined: true
  });

  await client.connect();
  db = client.db(env.databaseName);
  await ensureIndexes();
  console.log(`Banco conectado: ${env.databaseName}`);
}

export function getDb() {
  if (!db) {
    throw new Error("Banco de dados nao inicializado.");
  }

  return db;
}

export async function closeDatabase() {
  if (client) {
    await client.close();
  }
}

async function ensureIndexes() {
  await Promise.all([
    db.collection("guildConfigs").createIndex({ guildId: 1 }, { unique: true }),
    db.collection("pixKeys").createIndex({ guildId: 1, sellerId: 1 }, { unique: true }),
    db.collection("products").createIndex({ guildId: 1, sellerId: 1 }),
    db.collection("products").createIndex({ guildId: 1, status: 1 }),
    db.collection("carts").createIndex({ guildId: 1, customerId: 1, productId: 1, status: 1 }),
    db.collection("carts").createIndex({ channelId: 1 }, { unique: true, sparse: true }),
    db.collection("sales").createIndex({ guildId: 1, createdAt: -1 })
  ]);
}
