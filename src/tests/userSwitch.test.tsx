import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('user switching flow', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, String(value));
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
        clear: () => {
          store.clear();
        },
        key: (index: number) => Array.from(store.keys())[index] ?? null,
        get length() {
          return store.size;
        },
      },
    });
    Object.defineProperty(window, 'scrollTo', {
      configurable: true,
      value: () => undefined,
    });
  });

  it('switches cleanly between student and admin roles without freezing or showing stale data', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Login as Student: Aarav Sharma
    await user.click(screen.getByRole('button', { name: /aarav sharma/i }));
    await waitFor(
      () => {
        expect(screen.getByText(/student workspace/i)).toBeInTheDocument();
        expect(
          screen.getByRole('heading', { level: 1, name: /aarav/i })
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Switch to Admin: Dr. Meera Iyer via topbar menu
    await user.click(screen.getByRole('button', { name: /switch user menu/i }));
    await user.click(screen.getByRole('menuitem', { name: /dr\. meera iyer/i }));
    await waitFor(
      () => {
        expect(screen.getByText(/professor dashboard/i)).toBeInTheDocument();
        expect(
          screen.getByRole('heading', { level: 1, name: /meera/i })
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Switch to another Admin: Prof. Arjun Rao
    await user.click(screen.getByRole('button', { name: /switch user menu/i }));
    await user.click(screen.getByRole('menuitem', { name: /prof\. arjun rao/i }));
    await waitFor(
      () => {
        expect(screen.getByText(/professor dashboard/i)).toBeInTheDocument();
        expect(
          screen.getByRole('heading', { level: 1, name: /arjun/i })
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Confirm Meera's assignment is NOT visible to Arjun
    expect(
      screen.queryByText(/design system & token architecture/i)
    ).not.toBeInTheDocument();

    // Switch to Student: Diya Nair
    await user.click(screen.getByRole('button', { name: /switch user menu/i }));
    await user.click(screen.getByRole('menuitem', { name: /diya nair/i }));
    await waitFor(
      () => {
        expect(screen.getByText(/student workspace/i)).toBeInTheDocument();
        expect(
          screen.getByRole('heading', { level: 1, name: /diya/i })
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Logout back to login screen
    await user.click(screen.getByRole('button', { name: /switch user menu/i }));
    await user.click(screen.getByRole('menuitem', { name: /sign out/i }));
    await waitFor(() => {
      expect(screen.getByText(/interactive demo/i)).toBeInTheDocument();
    });
  });
});
