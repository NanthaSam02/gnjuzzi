import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const STORE_FILE = path.join(os.tmpdir(), "gnjuzzi-hitpay-orders-v1.json");

function getMemoryStore() {
  if (!globalThis.__gnjuzziHitpayOrderStore) {
    globalThis.__gnjuzziHitpayOrderStore = {
      orders: new Map(),
      processedRefs: new Set(),
    };
  }
  return globalThis.__gnjuzziHitpayOrderStore;
}

function readDiskStore() {
  try {
    if (!fs.existsSync(STORE_FILE)) return { orders: {}, processed: {} };
    const parsed = JSON.parse(fs.readFileSync(STORE_FILE, "utf8"));
    return {
      orders: parsed?.orders && typeof parsed.orders === "object" ? parsed.orders : {},
      processed: parsed?.processed && typeof parsed.processed === "object" ? parsed.processed : {},
    };
  } catch {
    return { orders: {}, processed: {} };
  }
}

function writeDiskStore(storeData) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(storeData), "utf8");
  } catch {
    // Non-fatal in read-only or ephemeral environments
  }
}

export function savePendingOrder(orderRecord) {
  const normalized = {
    status: "pending",
    invoiceSent: false,
    ...orderRecord,
    updatedAt: orderRecord.createdAt || new Date().toISOString(),
  };

  const mem = getMemoryStore();
  mem.orders.set(normalized.reference, normalized);
  if (normalized.paymentRequestId) {
    mem.orders.set(normalized.paymentRequestId, normalized);
  }

  const disk = readDiskStore();
  disk.orders[normalized.reference] = normalized;
  if (normalized.paymentRequestId) {
    disk.orders[normalized.paymentRequestId] = normalized;
  }
  writeDiskStore(disk);
}

export function getStoredOrder(referenceOrRequestId) {
  if (!referenceOrRequestId) return null;
  const mem = getMemoryStore();
  if (mem.orders.has(referenceOrRequestId)) {
    return mem.orders.get(referenceOrRequestId);
  }
  const disk = readDiskStore();
  const record = disk.orders[referenceOrRequestId] || null;
  if (record) {
    mem.orders.set(referenceOrRequestId, record);
  }
  return record;
}

export function updateOrderStatus(keys = [], status, extra = {}) {
  const validKeys = keys.filter(Boolean);
  if (validKeys.length === 0) return null;

  const mem = getMemoryStore();
  const disk = readDiskStore();
  const existing =
    validKeys.map((k) => mem.orders.get(k) || disk.orders[k]).find(Boolean) || {};

  const updated = {
    ...existing,
    ...extra,
    reference: existing.reference || extra.reference || validKeys[0],
    status,
    updatedAt: new Date().toISOString(),
  };

  for (const key of validKeys) {
    mem.orders.set(key, updated);
    disk.orders[key] = updated;
  }
  writeDiskStore(disk);
  return updated;
}

export function getProcessedRecord(keys = []) {
  const disk = readDiskStore();
  for (const key of keys) {
    if (key && disk.processed[key]) {
      return disk.processed[key];
    }
  }
  return null;
}

export function isOrderAlreadyProcessed(keys = []) {
  const mem = getMemoryStore();
  for (const key of keys) {
    if (key && mem.processedRefs.has(key)) return true;
  }
  const disk = readDiskStore();
  for (const key of keys) {
    if (key && disk.processed[key]) {
      mem.processedRefs.add(key);
      return true;
    }
  }
  return false;
}

export function markOrderProcessed(keys = [], metadata = {}) {
  const mem = getMemoryStore();
  const disk = readDiskStore();
  const stampedAt = new Date().toISOString();

  for (const key of keys) {
    if (!key) continue;
    mem.processedRefs.add(key);
    disk.processed[key] = { ...metadata, processedAt: stampedAt };
  }
  writeDiskStore(disk);
}
