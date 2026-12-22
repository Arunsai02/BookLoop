import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import NetworkStatusBanner from '../src/components/common/NetworkStatusBanner';

describe('NetworkStatusBanner', () => {
  let originalOnlineDescriptor: PropertyDescriptor | undefined;

  beforeEach(() => {
    originalOnlineDescriptor = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
  });

  afterEach(() => {
    cleanup();
    if (originalOnlineDescriptor) {
      Object.defineProperty(navigator, 'onLine', originalOnlineDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'onLine');
    }
  });

  it('announces an offline connection and clears the alert when online again', async () => {
    render(<NetworkStatusBanner />);

    expect(await screen.findByRole('alert')).toHaveTextContent('You’re offline');
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    fireEvent(window, new Event('online'));

    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });
});
