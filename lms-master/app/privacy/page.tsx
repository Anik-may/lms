import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy — Learn" };

const sections: [string, string[]][] = [
  [
    "What we store",
    [
      "Your account: name, email address and a hashed password. We never store the password itself.",
      "Your profile, if you fill it in: biography, language and links.",
      "Your learning: the courses you enrol in, lesson progress, quiz attempts, assignment submissions, questions, reviews and certificates.",
      "Your orders: what you bought and when. For card payments we keep the card brand and last four digits only, never the full card number.",
      "What teachers upload: course images, videos and files.",
    ],
  ],
  [
    "How we use it",
    [
      "To sign you in and show you your courses and progress.",
      "To let teachers see who is enrolled in their courses and answer questions and submissions.",
      "To send you emails you asked for or need: invitations to join and password reset links.",
      "We do not sell your data and we do not use it for advertising.",
    ],
  ],
  [
    "Email and Google",
    [
      "Emails from Learn are sent from our own Gmail account through the Gmail API. That access is limited to sending: Learn cannot read, change or delete any mail.",
      "Learn does not ask for access to your Google account and does not receive any data from it.",
    ],
  ],
  [
    "In your browser",
    [
      "Learn keeps a sign-in token in your browser's local storage so you stay signed in. Signing out removes it. We do not use tracking or advertising cookies.",
    ],
  ],
  [
    "Your choices",
    [
      "You can change your name, profile and password at any time from your account pages.",
      "To have your account and its data deleted, or to ask what we hold about you, reply to any email you received from Learn.",
    ],
  ],
];

export default function Privacy() {
  return (
    <main className="container-site pt-2">
      <div className="rounded-xl bg-surface p-6 sm:p-[3.13rem]">
        <h1 className="text-display font-medium leading-tight text-heading">Privacy policy</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          What Learn stores about you, why, and what you can do about it.
        </p>
      </div>
      <div className="mx-auto max-w-3xl px-1 pt-12">
        {sections.map(([title, items]) => (
          <section key={title} className="mb-10">
            <h2 className="text-xl font-semibold text-heading">{title}</h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-slate-600">
              {items.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-sm text-slate-500">Last updated 29 December 2026.</p>
      </div>
    </main>
  );
}
