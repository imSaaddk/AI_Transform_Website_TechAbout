// Vercel serverless entry point for the aiTransform API. Every /api/* request is handled here.
// The Express app lives in backend/src and is reused as-is.
import { createApp } from '../backend/src/app.js';
import { buildConfig } from '../backend/src/config.js';
import { openDb } from '../backend/src/db.js';

// Reused across warm invocations, so the MongoDB connection is opened once per instance.
let instance;

function getInstance() {
  if (!instance) {
    instance = (async () => {
      const config = buildConfig();
      const db = await openDb({ uri: config.mongodbUri, dbName: config.mongodbDb });
      return { app: createApp({ db, config }), db };
    })();
    // If connecting fails, try again on the next request.
    instance.catch(() => {
      instance = undefined;
    });
  }
  return instance;
}

export default async function handler(req, res) {
  const { app, db } = await getInstance();

  await new Promise((resolve) => {
    res.on('finish', resolve);
    res.on('close', resolve);
    app(req, res);
  });

  // Serverless functions can stop once the response is sent. Wait until pending writes reach MongoDB.
  await db.save();
}
