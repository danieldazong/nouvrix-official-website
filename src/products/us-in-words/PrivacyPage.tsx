import { ProductDocument, type DocSection } from '../ProductParts';
import { ProductLink } from '../ProductShell';
import { SUPPORT_EMAIL, supportMailto, US_IN_WORDS } from './brand';

/*
 * Every factual statement here was checked against the app's source, its pinned RevenueCat SDK
 * (react-native-purchases 11.1.1, purchases-ios 5.105.0) and RevenueCat's documentation.
 * Re-check this page whenever the app adds a dependency, permission or network request.
 */
const LAST_UPDATED = 'December 26, 2026';

const privacyEmail = <a href={supportMailto('Us in Words privacy request')}>{SUPPORT_EMAIL}</a>;

const SECTIONS: DocSection[] = [
  {
    id: 'scope',
    title: 'Who we are and what this covers',
    body: (
      <>
        <p>
          Us in Words (listed on the App Store as “Us in Words: Couples Game”) is developed and operated by Nouvrix LLC
          (“Nouvrix,” “we,” “us”). This policy covers the Us in Words app and the support we provide for it.
        </p>
        <p>
          It doesn’t cover the Nouvrix website or our other products and services. Those have their own{' '}
          <ProductLink route="privacy">privacy policy</ProductLink>.
        </p>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'No account needed',
    body: (
      <p>
        You don’t register or sign in to use Us in Words, and the app doesn’t ask for your name, email address, phone
        number or your partner’s details. It also doesn’t ask for access to your contacts, photos, camera, microphone or
        precise location.
      </p>
    ),
  },
  {
    id: 'on-device',
    title: 'Information stored on your device',
    body: (
      <>
        <p>The app saves the following on your device so the game works:</p>
        <ul>
          <li><strong>Preferences:</strong> the relationship stages and categories you choose, and your physical challenges and My Cards settings.</li>
          <li><strong>Your saved game:</strong> the cards in it, your place in the deck, which cards were completed or skipped, and when it started.</li>
          <li><strong>My Cards:</strong> the questions and activities you write, their type, and when you created or edited them.</li>
        </ul>
        <p>
          The app doesn’t send any of this to Nouvrix or to our service providers, and we can’t see it. Your spoken
          answers aren’t recorded.
        </p>
        <h3>Syncing and backups</h3>
        <p>
          This information isn’t synced between devices. The app is designed to leave it out of iPhone backups, but your
          device’s operating system controls how backups and transfers work, so we can’t guarantee that it will never be
          included in one, or that a backup will bring it back.
        </p>
      </>
    ),
  },
  {
    id: 'purchases',
    title: 'Purchases and the information they involve',
    body: (
      <>
        <p>
          Premium is an optional one-time purchase. Apple processes the payment through your Apple Account. We never
          receive your payment card details.
        </p>
        <p>
          We use RevenueCat, Inc. to confirm purchases, unlock Premium and restore it. The app contacts RevenueCat when it
          opens and when you return to it, even if you only use the free version, so it can check whether Premium is
          active. RevenueCat handles:
        </p>
        <ul>
          <li><strong>A random app user ID</strong> that its software creates for the app. We don’t connect it to your name or email address when you play.</li>
          <li><strong>A device identifier from Apple</strong> (the “identifier for vendor”), which is specific to our apps on your device. It isn’t the advertising identifier.</li>
          <li><strong>Purchase information:</strong> the Apple transaction or receipt, what was bought, when, the price and currency, and whether it’s still valid.</li>
          <li><strong>Technical information:</strong> device model, operating system and app versions, preferred languages, App Store country or region, and when the app was last used.</li>
          <li><strong>Your IP address,</strong> which is part of any internet request. RevenueCat may use it to work out your country. It says it then discards the address rather than storing it. The app doesn’t collect precise location.</li>
        </ul>
        <p>
          A copy of your random ID and purchase status is also kept on your device, so Premium can work offline. This copy
          may be included in your device backups.
        </p>
        <p>We can see purchase records in our RevenueCat and Apple developer accounts, but they don’t show us your name or payment details.</p>
      </>
    ),
  },
  {
    id: 'support-messages',
    title: 'When you contact us',
    body: (
      <p>
        If you write to us, we receive your email address and whatever you include in your message. Our email is handled
        by an outside email provider. Please leave out private details about your relationship or your partner that we
        don’t need.
      </p>
    ),
  },
  {
    id: 'tracking',
    title: 'Analytics, advertising and tracking',
    body: (
      <>
        <p>
          The app contains no advertising, no advertising trackers, no separate analytics service and no separate
          crash-reporting service. We don’t track you across other companies’ apps or websites, and we don’t sell your
          personal information.
        </p>
        <p>
          RevenueCat shows us purchase reports, such as how many people bought Premium. Apple may also give us usage and
          crash reports, depending on the sharing choices in your device settings.
        </p>
      </>
    ),
  },
  {
    id: 'use',
    title: 'How we use information',
    body: (
      <ul>
        <li>To provide Premium, confirm purchases and restore them.</li>
        <li>To answer your messages and fix problems.</li>
        <li>To understand sales and keep business and accounting records.</li>
        <li>To prevent fraud and misuse, and to meet legal obligations.</li>
      </ul>
    ),
  },
  {
    id: 'sharing',
    title: 'Who information is shared with',
    body: (
      <>
        <ul>
          <li><strong>Apple</strong> runs the App Store and processes payments. <a href="https://www.apple.com/legal/privacy/">Apple’s privacy policy</a></li>
          <li><strong>RevenueCat</strong> processes purchase information for us, as our service provider. <a href="https://www.revenuecat.com/privacy">RevenueCat’s privacy policy</a></li>
          <li><strong>Our email provider</strong> handles messages you send us.</li>
        </ul>
        <p>
          We expect service providers that handle this information for us to protect it to the same standard as this policy.
          We may also share information if the law requires it, to protect people’s rights or safety, or as part of a sale
          or merger of our business.
        </p>
        <p>
          RevenueCat uses its own service providers, such as cloud hosting companies, and stores data in the United States, so your information may be processed in a country other than your own.
        </p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How long information is kept',
    body: (
      <ul>
        <li><strong>On your device:</strong> until you remove it, as described below.</li>
        <li><strong>Purchase records:</strong> as long as we need them to provide and restore Premium, resolve disputes and meet legal or accounting obligations. Apple and RevenueCat also keep records under their own policies.</li>
        <li><strong>Support messages:</strong> as long as we need them to help you and keep a record of the request.</li>
      </ul>
    ),
  },
  {
    id: 'delete-local',
    title: 'Removing data from your device',
    body: (
      <>
        <ul>
          <li><strong>A card you wrote:</strong> open My Cards, tap Delete on the card and confirm.</li>
          <li><strong>Your saved game:</strong> open Settings, tap Reset saved game and confirm.</li>
          <li><strong>Everything the app has saved:</strong> delete the app from your device. Offloading it isn’t enough, because that keeps its data.</li>
        </ul>
        <p>
          Deleted cards and games can’t be recovered. Deleting the app also stops it contacting RevenueCat, but doesn’t
          erase purchase records already held by Apple or RevenueCat. You can still restore Premium if you reinstall.
        </p>
      </>
    ),
  },
  {
    id: 'requests',
    title: 'Requesting access or deletion',
    body: (
      <>
        <p>
          Email {privacyEmail} to ask for access to, or deletion of, information we or RevenueCat hold about you. Depending
          on where you live, you may have other rights too, such as correcting information or objecting to its use.
        </p>
        <p>
          Because there are no accounts, we may ask for details such as your purchase date and Apple order number to find
          your record. Sometimes we may not be able to match a record to you, especially if you’ve never made a purchase. If
          that happens, we’ll tell you.
        </p>
        <p>
          We may need to keep some records, for example to meet accounting obligations. If we delete your RevenueCat record
          and you use the app again, a new one will be created. For information Apple holds, contact Apple.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children’s privacy',
    body: (
      <p>
        Us in Words is made for adults who are dating or in a relationship. It isn’t directed to children, and we don’t
        knowingly collect personal information from them. If you believe a child has sent us personal information, email{' '}
        {privacyEmail} and we’ll look into it and delete it where appropriate.
      </p>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        The app keeps your cards and games in its private storage on your device, and its connections to RevenueCat are
        encrypted. A passcode on your device helps protect what’s stored there. No method of storage or transmission is
        completely secure, so we can’t promise absolute security.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        If our practices change, we’ll update this page and the date at the top. If a change is significant, we’ll also
        point it out in the app or its release notes.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact us',
    body: (
      <p>
        For any privacy question, email Nouvrix LLC at {privacyEmail}. For help with the app, visit the{' '}
        <ProductLink route={US_IN_WORDS.routes.support}>Support page</ProductLink>.
      </p>
    ),
  },
];

export function UsInWordsPrivacyPage() {
  return (
    <ProductDocument
      title="Privacy Policy"
      meta={`Us in Words: Couples Game. Last updated ${LAST_UPDATED}.`}
      intro={
        <>
          <p>
            Your conversations are yours. The cards you write and the games you play stay on your device, and we can’t read
            them.
          </p>
          <p>
            Some information does leave your device: the app uses a service called RevenueCat to check for and manage
            Premium purchases. This policy explains what that involves and the choices you have.
          </p>
        </>
      }
      sections={SECTIONS}
    />
  );
}
