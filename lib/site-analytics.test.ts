import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SiteAnalytics } from '@/components/SiteAnalytics';

const render = (gaId?: string) => renderToStaticMarkup(createElement(SiteAnalytics, { gaId }));

describe('SiteAnalytics', () => {
  it('adds nothing without a property ID', () => {
    expect(render()).toBe('');
  });

  it('queues the advertising opt-out in the page itself, ahead of the Google tag', () => {
    const script = render('G-TEST').match(/<script>(.*?)<\/script>/)?.[1] ?? '';
    const page: { dataLayer?: IArguments[] } = {};
    new Function('window', `with (window) { ${script} }`)(page);

    expect(page.dataLayer?.map((entry) => [...entry])).toEqual([
      ['set', 'allow_google_signals', false],
    ]);
  });
});
