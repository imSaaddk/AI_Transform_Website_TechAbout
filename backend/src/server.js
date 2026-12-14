import { createApp } from './app.js';
import { config } from './config.js';
import { openDb } from './db.js';

const db = await openDb({ uri: config.mongodbUri, dbName: config.mongodbDb, file: config.dataFile });
const app = createApp({ db, config });

const server = app.listen(config.port, () => {
  const storage = config.mongodbUri ? 'MongoDB' : 'JSON file';
  console.log(`aiTransform API listening on http://localhost:${config.port} (storage: ${storage})`);
});

// Finish in-flight requests and pending writes before exiting.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  });
}
