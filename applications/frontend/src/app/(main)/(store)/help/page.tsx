import type { Metadata } from "next";
import { Headphones, Mail, MessageCircle, PenLine } from "lucide-react";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Help Center", description: "Answers about shipping, returns, rentals, and your account." };

const FAQ = [
  {
    id: "shipping",
    q: "How much is shipping and how long does it take?",
    a: "Standard delivery is free on orders over $50 (otherwise $9.95) and takes 3–5 business days. Express delivery is $19.95 and arrives in 1–2 business days. Store pickup is always free.",
  },
  {
    id: "returns",
    q: "What is your return policy?",
    a: "You can return most items within 30 days of delivery. Open the order in Transactions and choose “Request a return”. Refunds go back to your original payment method once we receive the item.",
  },
  {
    id: "rentals",
    q: "How do rentals work?",
    a: "Choose pick-up and return dates on the Rent page, add gear with the + button, and check out. Rentals are priced per night (minimum one night: pick up one day, return the next). 3+ nights save 15%, 5+ nights 25%, and 7+ nights 35%. Pick-up and return are 10:00 AM – 6:00 PM.",
  },
  {
    id: "rental-fees",
    q: "Is there a deposit? What if I'm late or the gear comes back dirty?",
    a: "Each item carries a $100 security deposit ($200 for gear that retails at $300 or more), and it's waived for Nomad Club members — every Nomad account is a member. Late returns cost a one-time $25 fee plus the nightly rate for each extra night. Gear returned very dirty or wet has a cleaning fee of $25 or the first night's rate, whichever is less. Damage beyond normal wear is charged at repair cost; gear that can't be repaired or isn't returned is charged at retail price minus the rental fee you paid.",
  },
  {
    id: "rental-cancel",
    q: "Can I cancel or return a rental early?",
    a: "Cancel from Transactions before 12:00 PM (UTC) the day before pick-up for a full refund. After that, the first night for all items is non-refundable and the rest is refunded. Returning gear early doesn't refund unused nights.",
  },
  {
    id: "payment",
    q: "Which payment methods do you accept?",
    a: "Credit/debit cards (Visa, Mastercard, American Express, JCB), PayPal, Apple Pay / Google Pay, bank transfer (ACH), and Buy Now Pay Later. We never store your full card number.",
  },
  {
    id: "account",
    q: "I forgot my password. What should I do?",
    a: "Password reset by email isn't available yet. Please contact our support team below and we'll help you regain access to your account.",
  },
  {
    id: "perks",
    q: "What do Nomad Club members get?",
    a: "Members get 10% off with code NOMAD10, early access to sales, and free standard shipping. Creating an account automatically makes you a member.",
  },
];

const POLICIES = [
  { id: "privacy", title: "Privacy Policy", text: "We only collect the information needed to process your orders and rentals. We never sell your data, and card numbers are never stored on our servers." },
  { id: "terms", title: "Terms of Service", text: "Rented gear must be returned by the due date in the condition it was received, allowing for normal wear. Late returns are charged a one-time $25 fee plus the nightly rate for each late night." },
  { id: "cookies", title: "Cookie Policy", text: "We use essential browser storage to keep you signed in and remember your cart, rental dates, and theme preference. We don't use advertising cookies." },
];

export default function HelpPage() {
  return (
    <div className="max-w-4xl">
      <PageHeader title="Help Center" description="Answers about shipping, returns, rentals, and your account." />

      <section id="faq" className="scroll-mt-24">
        <h2 className="mb-3 text-xl font-semibold">Frequently asked questions</h2>
        <div className="card divide-y divide-line">
          {FAQ.map((f) => (
            <details key={f.id} id={f.id} className="group scroll-mt-24 p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}
                <span className="text-xl text-muted transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="contact" className="mt-10 scroll-mt-24">
        <h2 className="mb-3 text-xl font-semibold">Contact us</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Mail, t: "Email", d: "support@nomad.example", href: "mailto:support@nomad.example" },
            { icon: MessageCircle, t: "Live chat", d: "Daily, 8 AM – 8 PM (MT)", href: "mailto:support@nomad.example?subject=Live%20chat" },
            { icon: Headphones, t: "Phone", d: "+1 303 555 0142", href: "tel:+13035550142" },
          ].map((c) => (
            <a key={c.t} href={c.href} className="card p-5 transition hover:border-brand-400">
              <c.icon size={22} className="text-brand-600 dark:text-brand-300" />
              <p className="mt-3 font-semibold">{c.t}</p>
              <p className="text-sm text-muted">{c.d}</p>
            </a>
          ))}
        </div>
      </section>

      <section id="write-for-us" className="mt-10 scroll-mt-24 rounded-xl bg-surface p-6">
        <PenLine size={22} />
        <h2 className="mt-3 text-xl font-semibold">Share your adventure</h2>
        <p className="mt-1.5 text-sm text-muted">
          Have a trip report, guide, or gear tip? Send a short pitch and a few photos to{" "}
          <a href="mailto:stories@nomad.example" className="font-medium text-brand-700 underline dark:text-brand-300">stories@nomad.example</a> — our editors reply within a week.
        </p>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {POLICIES.map((p) => (
          <div key={p.id} id={p.id} className="card scroll-mt-24 p-5">
            <h2 className="font-semibold">{p.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
