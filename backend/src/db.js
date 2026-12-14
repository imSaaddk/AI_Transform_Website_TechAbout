import fs from 'node:fs';
import path from 'node:path';
import { MongoClient } from 'mongodb';

/**
 * Data layer.
 *
 * The API works on an in-memory copy of the data (`db.data`). Changes are written to MongoDB
 * when `db.save()` is called: only the documents that changed are upserted or deleted.
 * Writes run one after another in a queue, so concurrent requests cannot interleave.
 *
 * Modes (chosen by openDb):
 *  - uri:  MongoDB (production). Set MONGODB_URI.
 *  - file: JSON file (local development without MongoDB).
 *  - none: in memory (tests).
 *
 * Note: the in-memory copy is loaded once at startup. Run one API process per database.
 */

const COLLECTIONS = {
  users: { name: 'users', key: 'id' },
  sessions: { name: 'sessions', key: 'tokenHash' },
  tickets: { name: 'tickets', key: 'id' },
  affiliateEvents: { name: 'affiliate_events', key: 'id' },
  contacts: { name: 'contacts', key: 'id' },
  newsletter: { name: 'newsletter', key: 'email' },
};
const COUNTERS_DOC_ID = 'counters';

const emptyData = () => ({
  users: [],
  sessions: [],
  tickets: [],
  affiliateEvents: [],
  contacts: [],
  newsletter: [],
  counters: { ticket: 1000, invoice: 1000 },
});

const withDefaults = (stored) => ({
  ...emptyData(),
  ...stored,
  counters: { ...emptyData().counters, ...stored.counters },
});

function createMemoryDb() {
  return {
    data: emptyData(),
    save: async () => {},
    close: async () => {},
    destroy: async () => {},
  };
}

function createJsonDb(file) {
  const data = fs.existsSync(file) ? withDefaults(JSON.parse(fs.readFileSync(file, 'utf8'))) : emptyData();
  const save = async () => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, file);
  };
  return { data, save, close: async () => {}, destroy: async () => {} };
}

async function createMongoDb(uri, dbName) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  const database = client.db(dbName);

  await database.collection('users').createIndex({ email: 1 }, { unique: true });
  await database.collection('tickets').createIndex({ userId: 1 });
  await database.collection('affiliate_events').createIndex({ code: 1, type: 1 });

  // Load everything into memory.
  const data = emptyData();
  for (const [field, { name }] of Object.entries(COLLECTIONS)) {
    const docs = await database.collection(name).find({}).toArray();
    data[field] = docs.map(({ _id, ...rest }) => rest);
  }
  const countersDoc = await database.collection('meta').findOne({ _id: COUNTERS_DOC_ID });
  if (countersDoc) data.counters = { ...data.counters, ...countersDoc.values };

  // What is currently stored: field -> Map(id -> JSON). Used to detect changes.
  const stored = {};
  for (const [field, { key }] of Object.entries(COLLECTIONS)) {
    stored[field] = new Map(data[field].map((item) => [String(item[key]), JSON.stringify(item)]));
  }
  let storedCounters = JSON.stringify(data.counters);

  const flush = async () => {
    for (const [field, { name, key }] of Object.entries(COLLECTIONS)) {
      // Snapshot the current state first, so changes made during the await are saved by the next flush.
      const current = new Map(data[field].map((item) => [String(item[key]), { item, json: JSON.stringify(item) }]));
      const operations = [];
      for (const [id, { item, json }] of current) {
        if (stored[field].get(id) !== json) {
          operations.push({ replaceOne: { filter: { _id: id }, replacement: { _id: id, ...item }, upsert: true } });
        }
      }
      for (const id of stored[field].keys()) {
        if (!current.has(id)) operations.push({ deleteOne: { filter: { _id: id } } });
      }
      if (operations.length > 0) {
        await database.collection(name).bulkWrite(operations, { ordered: false });
      }
      stored[field] = new Map([...current].map(([id, { json }]) => [id, json]));
    }

    const countersJson = JSON.stringify(data.counters);
    if (countersJson !== storedCounters) {
      await database
        .collection('meta')
        .replaceOne({ _id: COUNTERS_DOC_ID }, { _id: COUNTERS_DOC_ID, values: data.counters }, { upsert: true });
      storedCounters = countersJson;
    }
  };

  let queue = Promise.resolve();
  const save = () => {
    queue = queue.then(flush).catch((error) => {
      console.error('MongoDB save failed. The change will be retried on the next save.', error.message);
    });
    return queue;
  };

  return {
    data,
    save,
    close: async () => {
      await queue;
      await client.close();
    },
    // Drops the whole database. Used by tests only.
    destroy: async () => {
      await queue;
      await database.dropDatabase();
      await client.close();
    },
  };
}

/**
 * Opens the data layer.
 * @param {object} options
 * @param {string} [options.uri] MongoDB connection string (takes priority)
 * @param {string} [options.dbName] MongoDB database name
 * @param {string} [options.file] JSON file path, used when no MongoDB URI is given
 */
export async function openDb({ uri, dbName = 'aitransform', file } = {}) {
  if (uri) return createMongoDb(uri, dbName);
  if (file) return createJsonDb(file);
  return createMemoryDb();
}
