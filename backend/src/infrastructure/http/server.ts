import { buildContainer } from './container';
import { createApp } from './app';

const PORT = Number(process.env.PORT) || 8080;

function startServer(): void {
  const container = buildContainer({ withDemoCards: true });
  const app = createApp(container);

  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  const shutdown = (signal: string): void => {
    console.log(`\n${signal} reçu. Arrêt propre du serveur...`);
    server.close(() => {
      console.log('Serveur arrêté.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
