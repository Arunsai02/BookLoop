import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ListingForm from '../src/features/listings/components/ListingForm';
import { listingsApi } from '../src/features/listings/services/listings.api';

vi.mock('../src/features/listings/services/listings.api', () => ({
  listingsApi: { uploadCover: vi.fn() },
}));

describe('ListingForm cover uploads', () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    vi.mocked(listingsApi.uploadCover).mockResolvedValue('/uploads/covers/cover-123.png');
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn(() => 'blob:cover-preview'),
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
    if (originalCreateObjectURL) {
      Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: originalCreateObjectURL });
    } else {
      Reflect.deleteProperty(URL, 'createObjectURL');
    }
    if (originalRevokeObjectURL) {
      Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: originalRevokeObjectURL });
    } else {
      Reflect.deleteProperty(URL, 'revokeObjectURL');
    }
  });

  it('uploads an accepted image and previews the returned cover URL', async () => {
    const user = userEvent.setup();
    render(<ListingForm onSubmit={vi.fn()} />);
    const file = new File(['png-data'], 'cover.png', { type: 'image/png' });

    await user.upload(screen.getByLabelText(/Upload cover image/), file);

    await waitFor(() => {
      expect(listingsApi.uploadCover).toHaveBeenCalledWith(file);
    });
    expect(await screen.findByRole('img', { name: 'Book cover preview' })).toHaveAttribute(
      'src',
      'http://localhost:5000/uploads/covers/cover-123.png'
    );
  });

  it('rejects unsupported image types without calling the upload API', async () => {
    render(<ListingForm onSubmit={vi.fn()} />);
    const file = new File(['gif-data'], 'cover.gif', { type: 'image/gif' });

    fireEvent.change(screen.getByLabelText(/Upload cover image/), {
      target: { files: [file] },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Choose a JPEG, PNG, or WEBP image no larger than 5 MB.'
    );
    expect(listingsApi.uploadCover).not.toHaveBeenCalled();
  });
});
