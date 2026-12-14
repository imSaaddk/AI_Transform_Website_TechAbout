import { createApp } from './app.js';
import { config } from './config.js';
import { openDb } from './db.js';

const db = openDb(config.dataFile);
const app = createApp({ db, config });

const server = app.listen(config.port, () => {
  console.log(`aiTransform API listening on http://localhost:${config.port}`);
});

// Finish in-flight requests before exiting.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
