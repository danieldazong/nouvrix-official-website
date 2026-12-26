import {
  Check,
  Flame,
  HandHeart,
  Heart,
  Infinity as InfinityIcon,
  MessagesSquare,
  MoonStar,
  Scale,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { FaqList, type Faq } from '../ProductParts';
import { ProductLink } from '../ProductShell';
import { CATEGORIES, RELEASE_STATUS, STAGES, US_IN_WORDS } from './brand';

const CATEGORY_ICONS: Record<(typeof CATEGORIES)[number]['id'], LucideIcon> = {
  deep: InfinityIcon,
  romance: Heart,
  fun: Sparkles,
  future: MoonStar,
  honest: MessagesSquare,
  intimacy: HandHeart,
  values: Scale,
  flirty: Flame,
};

const STEPS = [
  {
    title: 'Choose your relationship stage',
    text: 'Pick the one that fits you two, or more than one. The deck is dealt to match.',
  },
  {
    title: 'Pick a category, or Surprise Us',
    text: 'Choose the conversations you’re in the mood for, or let Surprise Us shuffle a mix from all eight.',
  },
  {
    title: 'Ask, share and enjoy',
    text: 'Talk through each question and try the playful challenges together. Skip any card, anytime.',
  },
];

const FREE = [
  '80 built-in cards',
  'Explore all eight categories',
  'Surprise Us with your eligible free cards',
  'Optional physical challenges',
];

const PREMIUM = [
  'All 1,000 built-in cards',
  'All eight complete categories',
  'Create and play your own cards',
  'The full eligible card library in Surprise Us',
  'One-time purchase, no subscription',
];

const FAQS: Faq[] = [
  {
    question: 'How do we play?',
    answer: (
      <p>
        Sit down together with one phone. Choose your relationship stage and a category, then read the card aloud.
        Either of you can ask or answer, and there’s no score or timer. Move between cards with the buttons or by
        swiping.
      </p>
    ),
  },
  {
    question: 'Do we both need the app?',
    answer: <p>No. Us in Words is played together, in person, on a single device.</p>,
  },
  {
    question: 'Which relationship stage should we choose?',
    answer: (
      <p>
        Whichever feels right: Talking Stage, Dating, In a Relationship, Engaged or Married. You can choose more than
        one and change your choice in Settings whenever you like.
      </p>
    ),
  },
  {
    question: 'What’s included for free?',
    answer: (
      <p>
        80 cards, ten from each of the eight categories. How many appear in a game depends on your relationship stage
        and preferences.
      </p>
    ),
  },
  {
    question: 'What does Premium add, and is it a subscription?',
    answer: (
      <p>
        Premium unlocks the other 920 built-in cards and My Cards, where you write your own. It’s a one-time purchase,
        not a subscription. The price will be shown in the app before you buy.
      </p>
    ),
  },
  {
    question: 'Do we need an account?',
    answer: <p>No. There’s nothing to sign up for.</p>,
  },
  {
    question: 'Can we play offline?',
    answer: (
      <p>
        Yes. The cards are built into the app. You need an internet connection to buy or restore Premium, and for the
        app to confirm a Premium purchase on a device for the first time.
      </p>
    ),
  },
  {
    question: 'Are the physical challenges optional?',
    answer: (
      <p>
        Always. Turn off “Include physical challenges” and cards that involve touch, such as hugs, kisses and massages,
        are left out. They never appear for couples who choose only Talking Stage. Every card can be skipped.
      </p>
    ),
  },
  {
    question: 'How do I restore Premium on a new iPhone?',
    answer: (
      <p>
        Sign in with the Apple Account you bought it with, then open Settings in the app and tap “Restore purchases.”
        There’s more help on the <ProductLink route={US_IN_WORDS.routes.support}>Support page</ProductLink>.
      </p>
    ),
  },
];

const sectionTitle = 'product-heading text-[32px] md:text-[46px] leading-[1.15] text-(--p-brand)';
const container = 'max-w-6xl mx-auto px-5 md:px-8';

function PlanList({ items, dark }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="flex flex-col gap-3.5 text-[17px] leading-[1.5]">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <Check
            className={`w-5 h-5 mt-0.5 shrink-0 ${dark ? 'text-(--p-accent)' : 'text-(--p-accent-text)'}`}
            aria-hidden="true"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function UsInWordsPage() {
  return (
    <>
      {/* Hero */}
      <section className={`${container} pt-8 md:pt-12 pb-20 md:pb-28 grid md:grid-cols-2 items-center gap-10 md:gap-8`}>
        <div className="flex flex-col items-start">
          <h1 className="product-heading text-[44px] sm:text-[56px] lg:text-[70px] leading-[1.06] text-(--p-brand)">
            Fall in love with the conversation.
          </h1>
          <p className="mt-6 text-[18px] md:text-[20px] leading-[1.6] max-w-[34ch] sm:max-w-[42ch]">
            Discover 1,000 meaningful questions and playful challenges designed to bring you closer, one card at a time.
          </p>
          <div className="mt-9 flex items-center gap-4">
            <img
              src={US_IN_WORDS.iconUrl}
              alt="Us in Words app icon"
              width={64}
              height={64}
              className="w-16 h-16 rounded-2xl shadow-[0_8px_20px_rgba(73,46,68,0.22)]"
            />
            <div>
              <p className="font-semibold text-[17px] text-(--p-brand)">{RELEASE_STATUS}</p>
              <p className="text-[15px] text-(--p-muted)">Us in Words: Couples Game</p>
            </div>
          </div>
        </div>
        <img
          src="/images/products/us-in-words/card-stack.png"
          alt="A stack of three cards in blush, rose and plum. The top card shows a heart and the name Us in Words."
          width={880}
          height={847}
          fetchPriority="high"
          className="w-full max-w-[340px] md:max-w-[520px] mx-auto"
        />
      </section>

      {/* Stages */}
      <section aria-labelledby="stages" className="bg-(--p-soft)">
        <div className={`${container} py-20 md:py-28`}>
          <h2 id="stages" className={sectionTitle}>
            Designed for every stage of love
          </h2>
          <p className="mt-5 text-[18px] leading-[1.6] max-w-[56ch]">
            A first conversation and a twentieth anniversary call for different questions. Tell the game where you two
            are, and it deals cards that fit.
          </p>
          <ol className="mt-10 md:mt-14 grid md:grid-cols-5 md:gap-6">
            {STAGES.map((stage) => (
              <li
                key={stage.label}
                className="relative pl-8 pb-8 last:pb-0 md:pl-0 md:pb-0 md:pt-8 border-l-2 md:border-l-0 md:border-t-2 border-(--p-accent)"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[9px] top-1 md:left-0 md:-top-[9px] w-4 h-4 rounded-full bg-(--p-accent) ring-4 ring-(--p-soft)"
                />
                <h3 className="product-heading text-[22px] leading-[1.25] text-(--p-brand)">{stage.label}</h3>
                <p className="mt-1.5 text-[16px] leading-[1.5]">{stage.hint}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Categories */}
      <section aria-labelledby="categories" className={`${container} py-20 md:py-28`}>
        <h2 id="categories" className={sectionTitle}>
          Explore eight conversation categories
        </h2>
        <p className="mt-5 text-[18px] leading-[1.6] max-w-[56ch]">
          832 conversation cards to talk over and 168 action cards to try together, from quiet and honest to openly
          flirty.
        </p>
        <ul className="mt-10 md:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c.id];
            return (
              <li
                key={c.id}
                className="rounded-[28px] p-2 flex flex-col shadow-[0_6px_18px_rgba(73,46,68,0.12)]"
                style={{ backgroundColor: c.tint, color: c.ink }}
              >
                <div className="flex-1 min-h-28 sm:min-h-40 flex items-center justify-center">
                  <Icon className="w-10 h-10 sm:w-12 sm:h-12" strokeWidth={1.5} aria-hidden="true" />
                </div>
                <div className="rounded-[20px] bg-(--p-surface) px-3.5 sm:px-5 py-4 min-h-32 sm:min-h-26">
                  <h3 className="product-heading text-[17px] sm:text-[20px] leading-[1.25] text-(--p-brand)">
                    {c.label}
                  </h3>
                  <p className="mt-1 text-[14px] sm:text-[15px] leading-[1.45] text-(--p-muted)">{c.tagline}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* How to play */}
      <section aria-labelledby="how-to-play" className="bg-(--p-brand) text-(--p-on-brand)">
        <div className={`${container} py-20 md:py-28 grid lg:grid-cols-[2fr_3fr] gap-12 lg:gap-20`}>
          <div>
            <h2 id="how-to-play" className="product-heading text-[32px] md:text-[46px] leading-[1.15]">
              How to play
            </h2>
            <p className="mt-5 text-[18px] leading-[1.65] text-(--p-on-brand-muted) max-w-[44ch]">
              One device, the two of you, and a little time. There are no turns to track: either person can read a card,
              ask it or answer it, however the conversation goes.
            </p>
          </div>
          <ol className="flex flex-col">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="flex gap-6 md:gap-8 py-7 first:pt-0 last:pb-0 border-b last:border-b-0 border-(--p-on-brand-muted)/25"
              >
                <span aria-hidden="true" className="product-heading text-[44px] leading-none text-(--p-accent) w-8 shrink-0">
                  {i + 1}
                </span>
                <div>
                  <h3 className="product-heading text-[23px] md:text-[26px] leading-[1.25]">{step.title}</h3>
                  <p className="mt-2 text-[17px] leading-[1.6] text-(--p-on-brand-muted) max-w-[50ch]">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* My Cards */}
      <section aria-labelledby="my-cards" className={`${container} py-20 md:py-28 grid md:grid-cols-2 gap-14 md:gap-12 items-center`}>
        <div>
          <h2 id="my-cards" className={sectionTitle}>
            Make it personal
          </h2>
          <p className="mt-5 text-[18px] leading-[1.65] max-w-[48ch]">
            With My Cards, part of Premium, you write your own questions and activities: an inside joke, something
            you’ve always wanted to ask, a challenge only the two of you would understand.
          </p>
          <p className="mt-4 text-[18px] leading-[1.65] max-w-[48ch]">
            Save them, edit them, play them as their own deck or mix them into Surprise Us. Your cards are stored on your
            device and aren’t sent to us.
          </p>
        </div>
        <figure className="flex flex-col items-center">
          <div className="grid w-full max-w-[400px]">
            {[
              { kind: 'Question', text: 'What did you really think on our first road trip?', pos: '-rotate-3 mr-10 sm:mr-16' },
              { kind: 'Action', text: 'Recreate the dinner from our first night in this apartment.', pos: 'rotate-2 ml-10 sm:ml-16 -mt-6' },
            ].map((card) => (
              <div
                key={card.kind}
                className={`${card.pos} rounded-[28px] bg-(--p-surface) border border-(--p-line) p-7 shadow-[0_12px_30px_rgba(73,46,68,0.14)]`}
              >
                <p className="text-[14px] font-semibold text-(--p-accent-text)">{card.kind}</p>
                <p className="product-heading mt-3 text-[22px] leading-[1.4] text-(--p-brand)">{card.text}</p>
              </div>
            ))}
          </div>
          <figcaption className="mt-7 text-[15px] text-(--p-muted)">Examples of cards you could write</figcaption>
        </figure>
      </section>

      {/* Free and Premium */}
      <section aria-labelledby="plans" className={`${container} pb-20 md:pb-28`}>
        <h2 id="plans" className={sectionTitle}>
          Start free. Unlock everything once.
        </h2>
        <div className="mt-10 md:mt-14 grid md:grid-cols-[5fr_6fr] gap-5 md:gap-6 items-stretch">
          <div className="rounded-[28px] bg-(--p-surface) border border-(--p-line) p-7 md:p-10">
            <h3 className="product-heading text-[28px] text-(--p-brand) mb-6">Free</h3>
            <PlanList items={FREE} />
          </div>
          <div className="rounded-[28px] bg-(--p-brand) text-(--p-on-brand) p-7 md:p-10 shadow-[0_16px_36px_rgba(73,46,68,0.22)]">
            <h3 className="product-heading text-[28px] mb-6">Premium</h3>
            <PlanList items={PREMIUM} dark />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq" className={`${container} pb-20 md:pb-28 grid lg:grid-cols-[2fr_3fr] gap-8 lg:gap-20`}>
        <h2 id="faq" className={sectionTitle}>
          Frequently asked questions
        </h2>
        <FaqList items={FAQS} />
      </section>
    </>
  );
}
