#!/usr/bin/env node
import * as fs from 'fs';
import * as https from 'https';
import * as path from 'path';

import { app, appReady } from './app';

let httpsServer: https.Server | null = null;

// used by shutdownCheck in readinessChecks
app.locals.shutdown = false;

const port: number = parseInt(process.env.PORT || '3100', 10);

const startServer = async (): Promise<void> => {
  await appReady;

  if (app.locals.ENV === 'development') {
    // Local HTTPS keeps browser behaviour closer to production when testing forms/cookies.
    const sslDirectory = path.join(__dirname, 'resources', 'localhost-ssl');
    const sslOptions = {
      cert: fs.readFileSync(path.join(sslDirectory, 'localhost.crt')),
      key: fs.readFileSync(path.join(sslDirectory, 'localhost.key')),
    };
    httpsServer = https.createServer(sslOptions, app);
    httpsServer.listen(port, () => {
      console.log(`Application started: https://localhost:${port}`);
    });
    return;
  }

  app.listen(port, () => {
    console.log(`Application started: http://localhost:${port}`);
  });
};

void startServer();

function gracefulShutdownHandler(signal: string) {
  console.log(`⚠️ Caught ${signal}, gracefully shutting down. Setting readiness to DOWN`);
  // stop the server from accepting new connections
  app.locals.shutdown = true;

  setTimeout(() => {
    console.log('Shutting down application');
    // Close server if it's running
    httpsServer?.close(() => {
      console.log('HTTPS server closed');
    });
  }, 4000);
}

process.on('SIGINT', gracefulShutdownHandler);
process.on('SIGTERM', gracefulShutdownHandler);
