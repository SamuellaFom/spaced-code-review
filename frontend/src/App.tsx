import type { ReviewApiPort } from './application/ports/ReviewApiPort';
import { ReviewSessionPage } from './infrastructure/ui/components/ReviewSessionPage';

interface AppProps {
  api: ReviewApiPort;
}

function App({ api }: AppProps) {
  return (
    <main>
      <h1>Revue de code espacée</h1>
      <ReviewSessionPage api={api} />
    </main>
  );
}

export default App;
