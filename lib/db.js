import { MongoClient } from "mongodb";

// Satu koneksi dipakai ulang antar pemanggilan fungsi (warm start).
let clientPromise = null;

export function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (!clientPromise) {
    clientPromise = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 })
      .connect()
      .catch((e) => { clientPromise = null; throw e; });
  }
  return clientPromise.then((c) => c.db(process.env.MONGODB_DB || "dca_panel"));
}
