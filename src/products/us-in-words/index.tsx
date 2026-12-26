import type { PageRoute } from '../../data/nouvrixData';
import { ProductShell } from '../ProductShell';
import { US_IN_WORDS } from './brand';
import { UsInWordsPage } from './LandingPage';
import { UsInWordsPrivacyPage } from './PrivacyPage';
import { UsInWordsSupportPage } from './SupportPage';

/** The page for an Us in Words route, or null when the route belongs to the main site. */
export function renderUsInWords(route: PageRoute) {
  const { home, privacy, support } = US_IN_WORDS.routes;
  const page =
    route === home ? <UsInWordsPage />
    : route === privacy ? <UsInWordsPrivacyPage />
    : route === support ? <UsInWordsSupportPage />
    : null;
  return page && (
    <ProductShell brand={US_IN_WORDS} currentRoute={route}>
      {page}
    </ProductShell>
  );
}
