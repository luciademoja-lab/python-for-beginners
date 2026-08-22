import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, afterEach, vi } from 'vitest';
import MainLayout from './templates/MainLayout/MainLayout';
import { AuthProvider } from '../context/AuthContext';
import { EntitlementsProvider } from '../context/EntitlementsContext';

/**
 * The sticky footer lives in App.css and hangs entirely on these two class
 * names. They drifted apart once already — App.css styled `.app-container` and
 * `.main-content` while the layout rendered `.main-layout` and
 * `.content-wrapper`, so the rules matched nothing and the footer rode up
 * whenever a page was short. Nothing else would have caught that.
 */
describe('MainLayout', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders the class names the sticky-footer CSS targets', () => {
    const { container } = render(
      <BrowserRouter>
        <AuthProvider>
          <EntitlementsProvider>
            <MainLayout>
              <p>content</p>
            </MainLayout>
          </EntitlementsProvider>
        </AuthProvider>
      </BrowserRouter>,
    );

    const layout = container.querySelector('.main-layout');
    expect(layout).not.toBeNull();
    // The wrapper must be a direct child: `flex: 1` only pushes the footer
    // down if the two are siblings in the same flex column.
    const wrapper = layout?.querySelector(':scope > .content-wrapper');
    expect(wrapper).not.toBeNull();
    expect(wrapper).toHaveTextContent('content');
    expect(layout?.querySelector(':scope > .site-footer')).not.toBeNull();
  });
});
