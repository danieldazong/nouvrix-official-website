import { FaqList, ProductDocument, type DocSection, type Faq } from '../ProductParts';
import { ProductLink } from '../ProductShell';
import { SUPPORT_EMAIL, supportMailto, US_IN_WORDS } from './brand';

const APPLE_REFUNDS = 'https://support.apple.com/en-us/118223';

const FAQS: Faq[] = [
  {
    question: 'Is Premium a subscription?',
    answer: <p>No. It’s a one-time purchase, so there’s nothing to renew or cancel.</p>,
  },
  {
    question: 'Can I get a refund?',
    answer: (
      <p>
        Apple handles payments and refunds for App Store purchases. Follow{' '}
        <a href={APPLE_REFUNDS}>Apple’s refund instructions</a> to send a request.
      </p>
    ),
  },
  {
    question: 'Can we play on two phones?',
    answer: <p>Us in Words is made for one shared device. Games and cards don’t sync between phones.</p>,
  },
  {
    question: 'Do I need an account to get help?',
    answer: <p>No. The app has no accounts. Just email us and describe what’s happening.</p>,
  },
  {
    question: 'Why do I see fewer cards than the total?',
    answer: (
      <p>
        Each game only includes cards that match your relationship stage, categories, physical challenges setting and
        Free or Premium access. Surprise Us also limits how many action cards it mixes in.
      </p>
    ),
  },
];

const SECTIONS: DocSection[] = [
  {
    id: 'contact',
    title: 'Contact us',
    body: (
      <>
        <p>
          Email <a href={supportMailto('Us in Words support')}>{SUPPORT_EMAIL}</a>. You can also use the{' '}
          <ProductLink route="contact">Nouvrix contact form</ProductLink>.
        </p>
        <p>It helps us if you include:</p>
        <ul>
          <li>Your device model and iOS version.</li>
          <li>The app version, shown at the bottom of Settings in the app.</li>
          <li>What you were doing, and the exact message you saw.</li>
        </ul>
        <p>Please don’t send payment card numbers or passwords. We’ll never need them.</p>
      </>
    ),
  },
  {
    id: 'restore',
    title: 'Restore Premium',
    body: (
      <>
        <p>Use this after reinstalling the app or moving to a new device. You won’t be charged again.</p>
        <ol>
          <li>Check that your device is online and signed in to the App Store with the Apple Account you used to buy Premium.</li>
          <li>Open Us in Words and go to <strong>Settings</strong>.</li>
          <li>Under Premium, tap <strong>Restore purchases</strong>.</li>
          <li>Wait for the “Purchase restored” message.</li>
        </ol>
        <p>The Premium screen has a Restore Purchases button that does the same thing.</p>
      </>
    ),
  },
  {
    id: 'purchase-problems',
    title: 'A purchase didn’t go through',
    body: (
      <ul>
        <li><strong>“The store is unavailable right now.”</strong> Check your connection, then tap Try Again on the Premium screen.</li>
        <li><strong>“Purchase pending.”</strong> Apple is waiting for the payment to be approved, for example by a family organizer. Premium unlocks once it is.</li>
        <li><strong>“Purchases aren’t allowed on this device or account.”</strong> In-app purchases may be switched off under Screen Time in your device’s Settings.</li>
        <li><strong>“Your purchase couldn’t be confirmed yet.”</strong> Wait a moment, then use Restore purchases. Don’t start a second purchase.</li>
        <li><strong>Payment declined.</strong> Check the payment method on your Apple Account. We can’t see or change it.</li>
      </ul>
    ),
  },
  {
    id: 'missing-premium',
    title: 'I bought Premium but it’s locked',
    body: (
      <>
        <ol>
          <li>Connect to the internet, then close and reopen the app.</li>
          <li>Go to Settings and tap Restore purchases.</li>
          <li>If you see “Nothing to restore,” check that you’re signed in to the App Store with the Apple Account that made the purchase.</li>
          <li>Check that the purchase wasn’t refunded. A refund removes Premium.</li>
        </ol>
        <p>
          Still locked? <a href={supportMailto('Us in Words: Premium is locked')}>Email us</a> with the purchase date and
          the order number from your Apple receipt.
        </p>
      </>
    ),
  },
  {
    id: 'my-cards',
    title: 'Create, edit and delete your own cards',
    body: (
      <>
        <p>My Cards is part of Premium. Open the <strong>My Cards</strong> tab to manage your cards.</p>
        <ul>
          <li><strong>Create:</strong> tap Create Card, choose Question or Action, write up to 240 characters, then tap Save.</li>
          <li><strong>Edit:</strong> tap Edit on the card, make your changes and tap Save.</li>
          <li><strong>Delete:</strong> tap Delete on the card and confirm. This can’t be undone.</li>
        </ul>
        <p>
          If an action involves touch, turn on “Involves physical touch” so it follows your physical challenges setting.
        </p>
        <p>
          To mix your cards into Surprise Us, turn on “Include My Cards in Surprise Us” on the screen where you choose how
          to play.
        </p>
        <h3>Where your cards are kept</h3>
        <p>
          The app saves your cards on your device and doesn’t sync them. It’s designed to leave them out of iPhone backups,
          so don’t count on a backup to bring them back. If you delete the app or change phones, expect to lose them, and
          keep a copy of any you’d miss. We can’t recover them for you.
        </p>
        <p>If Premium becomes inactive, your cards stay on the device. You can delete them, but not play or edit them, until it’s active again.</p>
      </>
    ),
  },
  {
    id: 'saved-game',
    title: 'Continue or reset a saved game',
    body: (
      <>
        <p>Your game is saved on your device as you play, so you can leave at any time.</p>
        <ul>
          <li><strong>Continue:</strong> tap Continue Session on the Home screen.</li>
          <li><strong>Reset:</strong> go to Settings, tap Reset saved game, then confirm.</li>
        </ul>
        <p>The app keeps one saved game. Starting a new one replaces it. Resetting a game doesn’t delete your cards or your purchase.</p>
      </>
    ),
  },
  {
    id: 'physical-challenges',
    title: 'Turn physical challenges on or off',
    body: (
      <>
        <p>
          Some action cards involve touch, such as a hug, a kiss or a massage. The <strong>Include physical challenges</strong>{' '}
          switch in Settings controls whether they appear. It’s on by default, and you’ll also find it on the screen where
          you choose how to play.
        </p>
        <p>
          Cards that involve touch are never shown when Talking Stage is the only stage you’ve chosen. Every card is
          optional: only do what you’re both comfortable with, and tap Skip for anything else.
        </p>
      </>
    ),
  },
  {
    id: 'privacy-requests',
    title: 'Privacy and data requests',
    body: (
      <p>
        To ask about your data, or to request access or deletion, email{' '}
        <a href={supportMailto('Us in Words privacy request')}>{SUPPORT_EMAIL}</a>. The{' '}
        <ProductLink route={US_IN_WORDS.routes.privacy}>Privacy Policy</ProductLink> explains what the app handles and how
        to remove what’s stored on your device.
      </p>
    ),
  },
  { id: 'faq', title: 'Frequently asked questions', body: <FaqList items={FAQS} /> },
];

export function UsInWordsSupportPage() {
  return (
    <ProductDocument
      title="How can we help?"
      intro={
        <p>
          Quick fixes for purchases, saved games and your own cards. If you can’t find what you need, email{' '}
          <a href={supportMailto('Us in Words support')}>{SUPPORT_EMAIL}</a>.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
