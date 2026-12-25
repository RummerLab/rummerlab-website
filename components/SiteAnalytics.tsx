import { GoogleAnalytics } from '@next/third-parties/google';

/**
 * Must be queued before Google's `config` command, so it is a plain inline script:
 * the browser runs it while reading the page, before the scripts `GoogleAnalytics` adds.
 */
export const DISABLE_ADVERTISING_FEATURES = `window.dataLayer=window.dataLayer||[];(function(){window.dataLayer.push(arguments)})('set','allow_google_signals',false);`;

interface SiteAnalyticsProps {
  gaId?: string;
}

/** Google Analytics page counts, with Google's advertising features turned off. */
export const SiteAnalytics = ({ gaId }: SiteAnalyticsProps) => {
  if (!gaId) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: DISABLE_ADVERTISING_FEATURES }} />
      <GoogleAnalytics gaId={gaId} />
    </>
  );
};
