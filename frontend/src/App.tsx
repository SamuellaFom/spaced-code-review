import type { ReviewApiPort } from './application/ports/ReviewApiPort';
import { CardsPage } from './infrastructure/ui/components/CardsPage';
import { ReviewSessionPage } from './infrastructure/ui/components/ReviewSessionPage';

interface AppProps {
  api: ReviewApiPort;
}

function App({ api }: AppProps) {
  return (
    <main>
      <h1>Revue de code espacée</h1>
      <CardsPage api={api} />
      <ReviewSessionPage api={api} />
    </main>
  );
}

export default App;
