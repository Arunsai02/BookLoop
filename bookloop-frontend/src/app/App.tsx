import { AppProviders } from './providers';
import { AppRouter } from './router';
import ErrorBoundary from '../components/common/ErrorBoundary';
import NetworkStatusBanner from '../components/common/NetworkStatusBanner';

function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <NetworkStatusBanner />
        <AppRouter />
      </AppProviders>
    </ErrorBoundary>
  );
}

export default App;
