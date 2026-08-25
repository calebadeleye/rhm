import { Seo } from "@/components/seo/Seo";
import { env } from "@/lib/env";

export default function Privacy() {
  return (
    <>
      <Seo title="Privacy Policy" description="How Redemption Radio collects, uses and protects your information." path="/privacy" />

      <section className="container-page max-w-3xl py-16">
        <h1 className="text-3xl font-bold text-ink">Privacy Policy</h1>
        <p className="mt-2 text-sm text-ink-faint">Last updated August 2026</p>

        <div className="prose-content mt-8 space-y-6 text-ink-soft">
          <p>
            Redemption Hour Ministries ("we", "us") operates Redemption Radio, including this
            website and the Redemption Radio mobile app for Android and iOS. This policy
            explains what information we collect, how it is used, and the choices you have —
            across both the website and the app.
          </p>

          <section>
            <h2 className="mb-2 text-lg font-bold text-ink">Information You Provide To Us</h2>
            <p>
              We collect information only when you choose to give it to us: your name, email
              address, phone number, and the content of any prayer requests, testimonies,
              newsletter subscriptions, or contact form messages you submit. Every prayer
              request and testimony form lets you submit anonymously — name and email are
              optional whenever you choose that option.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-ink">The Mobile App: Listening, Reminders &amp; Favorites</h2>
            <p>
              Streaming the live station, browsing the schedule, saving a program reminder, and
              favoriting a song are all designed to work without identifying you. The app does
              not create accounts, does not assign you an advertising or device ID, and does not
              attach your identity to a reminder or a favorite. Your theme preference (light/dark)
              and whether reminders are turned on are stored only on your own device and are
              never transmitted to us. We do not use analytics, advertising, or third-party
              tracking SDKs in the app.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-ink">Prayer Requests &amp; Testimonies</h2>
            <p>
              Prayer requests are kept strictly private and are shared only with our prayer team.
              Testimony submissions are reviewed by our moderation team before any decision is
              made about publishing them, and are never published automatically or without
              consent.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-ink">How We Use Information</h2>
            <p>
              We use the information you provide to respond to your messages, pray for your
              requests, send newsletter updates you've opted into, and improve our programming.
              We do not sell your personal information, and we do not share it with third parties
              for their own marketing or advertising purposes. Data submitted through our forms is
              transmitted securely (HTTPS) to our own servers.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-ink">Data Retention &amp; Deletion</h2>
            <p>
              We keep submitted prayer requests, testimonies, and messages only as long as needed
              to respond to them and serve our ministry purpose. You can ask us to delete any
              information you've submitted at any time by emailing us at the address below with
              enough detail (e.g. the email or name used, and roughly when you submitted it) for
              us to locate it — we'll confirm once it's removed.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-ink">Children's Privacy</h2>
            <p>
              Redemption Radio is a general-audience ministry service and is not directed at
              children. We do not knowingly collect personal information from children under 13.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-ink">Changes To This Policy</h2>
            <p>
              We may update this policy from time to time. The "Last updated" date at the top of
              this page reflects the most recent revision.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-ink">Contact</h2>
            <p>
              Questions about this policy, or requests to delete your information, can be
              directed to{" "}
              <a href={`mailto:${env.contactEmail}`} className="text-brand-700 underline">{env.contactEmail}</a>.
            </p>
          </section>
        </div>
      </section>
    </>
  );
}
