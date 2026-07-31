import { AppProviders } from './providers';
import { AppRouter } from './router';
import ErrorBoundary from '../components/common/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </ErrorBoundary>
  );
}

export default App;
