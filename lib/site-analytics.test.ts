import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DISABLE_ADVERTISING_FEATURES, SiteAnalytics } from '@/components/SiteAnalytics';

const render = (gaId?: string) => renderToStaticMarkup(createElement(SiteAnalytics, { gaId }));

describe('SiteAnalytics', () => {
  it('adds nothing without a property ID', () => {
    expect(render()).toBe('');
  });

  it('puts the advertising opt-out in the page itself', () => {
    expect(render('G-TEST')).toContain(DISABLE_ADVERTISING_FEATURES);
  });

  it('queues the opt-out as a Google tag command', () => {
    const page: { dataLayer?: IArguments[] } = {};
    new Function('window', DISABLE_ADVERTISING_FEATURES)(page);

    expect(page.dataLayer?.map((entry) => [...entry])).toEqual([
      ['set', 'allow_google_signals', false],
    ]);
  });
});
