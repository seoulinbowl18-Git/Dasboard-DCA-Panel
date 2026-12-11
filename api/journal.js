import { timingSafeEqual } from "node:crypto";
import { getDb } from "../lib/db.js";

// Field yang boleh disimpan untuk satu trade (selain id).
const NUM = ["entry", "sl", "tp", "exit", "margin", "lots", "cs", "lev", "fee", "comm", "fx"];
const STR = { mkt: 20, date: 20, pair: 20, side: 10, setup: 40, tf: 10, plan: 10, why: 4000, note: 4000, updated: 40 };

function keyOk(req) {
  const want = process.env.JOURNAL_KEY || "";
  const got = String(req.headers["x-journal-key"] || "");
  if (want.length < 8 || got.length !== want.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

function clean(t) {
  if (!t || typeof t !== "object") return null;
  const id = String(t.id || "");
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return null;
  const doc = { _id: id };
  for (const k of NUM) { const v = Number(t[k]); doc[k] = Number.isFinite(v) ? v : null; }
  for (const [k, max] of Object.entries(STR)) doc[k] = t[k] == null ? "" : String(t[k]).slice(0, max);
  return doc;
}

async function body(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 200000) throw new Error("too_large"); }
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const dbp = getDb();
  if (!dbp) return res.status(503).json({ error: "not_configured" });
  if (!keyOk(req)) return res.status(401).json({ error: "bad_key" });
  try {
    const db = await dbp;
    const trades = db.collection("trades"), settings = db.collection("settings");
    if (req.method === "GET") {
      const list = await trades.find({}).sort({ date: -1 }).limit(5000).toArray();
      const s = await settings.findOne({ _id: "journal" });
      return res.status(200).json({ trades: list.map(({ _id, ...r }) => ({ id: _id, ...r })), cap: s?.cap ?? null });
    }
    if (req.method === "POST") {
      const b = await body(req);
      if (b.action === "save") {
        const doc = clean(b.trade);
        if (!doc) return res.status(400).json({ error: "bad_trade" });
        await trades.replaceOne({ _id: doc._id }, doc, { upsert: true });
        return res.status(200).json({ ok: true });
      }
      if (b.action === "bulk" && Array.isArray(b.trades)) {
        const docs = b.trades.slice(0, 2000).map(clean).filter(Boolean);
        if (docs.length) await trades.bulkWrite(docs.map((d) => ({ replaceOne: { filter: { _id: d._id }, replacement: d, upsert: true } })));
        return res.status(200).json({ ok: true, saved: docs.length });
      }
      if (b.action === "delete") {
        const id = String(b.id || "");
        if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return res.status(400).json({ error: "bad_id" });
        await trades.deleteOne({ _id: id });
        return res.status(200).json({ ok: true });
      }
      if (b.action === "cap") {
        const cap = Number(b.cap);
        if (!(cap > 0)) return res.status(400).json({ error: "bad_cap" });
        await settings.updateOne({ _id: "journal" }, { $set: { cap } }, { upsert: true });
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ error: "bad_action" });
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "server" });
  }
}
