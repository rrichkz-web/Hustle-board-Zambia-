import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  FileText,
  Flag,
  Lock,
  MapPin,
  ShieldCheck,
} from 'lucide-react';

interface SafetyTermsViewProps {
  onBack: () => void;
}

export function SafetyTermsView({ onBack }: SafetyTermsViewProps) {
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-[#0D6B3F] hover:underline mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="flex items-center gap-3.5 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-[#0D6B3F] text-white flex items-center justify-center shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#141A16] tracking-tight">
            Terms &amp; Safety Tips
          </h1>
          <p className="text-sm text-[#526057]">
            Stay safe while finding jobs, services, and deals across Zambia.
          </p>
        </div>
      </div>

      {/* Urgent golden rule banner */}
      <div className="rounded-2xl bg-[#FDF0E8] border border-[#F3C8A9] p-5 mb-6 flex items-start gap-3.5">
        <AlertTriangle className="w-6 h-6 text-[#C84B06] shrink-0 mt-0.5" />
        <div>
          <h2 className="font-display font-bold text-lg text-[#9E3804]">
            Never send money before meeting.
          </h2>
          <p className="mt-1 text-sm text-[#6E2D09] leading-relaxed">
            Do not send Airtel Money, MTN MoMo, Zamtel, or bank deposits for delivery fees, job registration, or item reservations before meeting the person and checking everything in person.
          </p>
        </div>
      </div>

      {/* Safety Tips */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(20,26,22,0.06)] space-y-5 mb-5">
        <h2 className="font-display font-bold text-xl text-[#141A16]">
          Safety Tips for Zambia
        </h2>

        <div className="space-y-4 text-sm text-[#3A463E] leading-relaxed">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#0D6B3F] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-[#141A16]">Meet in busy public places</h3>
              <p className="mt-0.5">
                Arrange meetups during daylight hours at well-known spots such as shopping malls, town centres, or filling stations. Tell a friend or family member where you are going.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0D6B3F] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-[#141A16]">Inspect items and verify jobs</h3>
              <p className="mt-0.5">
                Test phones, electronics, and appliances thoroughly before paying. Real employers do not ask you to pay upfront for interviews, uniforms, or processing fees.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#0D6B3F] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-[#141A16]">Protect personal details</h3>
              <p className="mt-0.5">
                Never share your mobile money PIN, one-time passwords (OTP), banking passwords, or photos of your NRC over WhatsApp chat.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Flag className="w-5 h-5 text-[#C84B06] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-[#141A16]">Report scams quickly</h3>
              <p className="mt-0.5">
                Use the <span className="font-semibold text-[#141A16]">Report Scam</span> button on any suspicious post to flag upfront-payment requests, fake listings, or misleading prices.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Ban className="w-5 h-5 text-[#C84B06] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-[#141A16]">Block unwanted users</h3>
              <p className="mt-0.5">
                Use <span className="font-semibold text-[#141A16]">Block User</span> on any listing to immediately hide all posts from that seller or poster. You can review or unblock users anytime in Profile.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Terms of Use */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(20,26,22,0.06)] space-y-4">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-[#0D6B3F]" />
          <h2 className="font-display font-bold text-xl text-[#141A16]">
            Terms of Use
          </h2>
        </div>

        <ol className="list-decimal pl-5 space-y-2.5 text-sm text-[#3A463E] leading-relaxed">
          <li>
            <span className="font-semibold text-[#141A16]">Honest listings only:</span> Every job, service, item for sale, or gig must be genuine, lawful in Zambia, and accurately priced in Kwacha.
          </li>
          <li>
            <span className="font-semibold text-[#141A16]">No prohibited content:</span> Fraud, stolen goods, pyramid schemes, counterfeit items, and abusive or discriminatory posts are strictly prohibited.
          </li>
          <li>
            <span className="font-semibold text-[#141A16]">Owner responsibility:</span> You must sign in with your name and phone number to post. Only the owner of a post can delete it from their account.
          </li>
          <li>
            <span className="font-semibold text-[#141A16]">Direct peer-to-peer board:</span> Hustle Board Zambia connects buyers, sellers, employers, and workers directly via WhatsApp and does not handle payments, deliveries, or background checks.
          </li>
          <li>
            <span className="font-semibold text-[#141A16]">Account security &amp; privacy:</span> Posting requires a verified email account protected by Firebase Authentication. Only the account owner can edit or delete their posts.
          </li>
        </ol>
      </div>
    </section>
  );
}
