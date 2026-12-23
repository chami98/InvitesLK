import { PlanComparison } from "@/components/landing/PlanComparison";
import { ADD_ONS, LAUNCH_OFFER, PLANS, type Plan } from "@/lib/pricing";
import { currentPrice, FEATURES, formatLkr, launchPrice, whatsappHref } from "@/lib/pricing-format";

const serif = { fontFamily: "var(--font-playfair), serif" };

/** Opens WhatsApp in a new tab, or stays on the page while there is no real number. */
function WhatsAppLink({ message, className, children }: {
  message: string;
  className: string;
  children: React.ReactNode;
}) {
  const href = whatsappHref(message);
  const external = href.startsWith("https:");
  return (
    <a href={href} className={className} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  const offer = launchPrice(plan);
  const headingId = `plan-${plan.id}`;

  return (
    <li
      aria-labelledby={headingId}
      className={`relative flex flex-col rounded-2xl text-center ${
        plan.highlighted
          ? "border-2 border-amber-300 bg-slate-800 p-[23px] shadow-xl shadow-black/40"
          : "border border-slate-700 p-6"
      }`}
    >
      <h3 id={headingId} className="mt-2 text-2xl text-white" style={serif}>
        {plan.name}
        {plan.badge ? (
          <>
            <span className="sr-only">, </span>
            <span className="absolute left-1/2 top-0 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-300 px-4 py-1 text-xs font-semibold text-slate-900" style={{ fontFamily: "var(--font-inter), sans-serif" }}>
              <svg aria-hidden viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor">
                <path d="M8 .8l2.1 4.5 4.9.6-3.6 3.4.9 4.9L8 11.8l-4.3 2.4.9-4.9L1 5.9l4.9-.6z" />
              </svg>
              {plan.badge}
            </span>
          </>
        ) : null}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-300 md:min-h-[2.8rem]">{plan.tagline}</p>

      {/* Fixed height keeps the feature lists level when one card shows two prices. */}
      <div className="mt-5 flex min-h-32 flex-col items-center justify-center">
        {offer !== null ? (
          <p className="text-base text-slate-300">
            <span className="sr-only">Original price: </span>
            <s>{formatLkr(plan.price)}</s>
          </p>
        ) : null}
        <p className="text-3xl text-white" style={serif}>
          <span className="sr-only">{offer !== null ? "Current price: " : "Price: "}</span>
          {formatLkr(currentPrice(plan))}
        </p>
        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-300">one-time payment</p>
        {offer !== null ? (
          <p className="mt-2 text-sm font-medium text-amber-200">
            Launch price for our first {LAUNCH_OFFER.couples} couples
          </p>
        ) : null}
      </div>

      <ul className="mt-5 flex-1 space-y-2.5 border-t border-slate-700 pt-5 text-left text-sm text-slate-200">
        {plan.cardFeatures.map((key) => {
          const line = FEATURES[key].line(plan);
          return line ? (
            <li key={key} className="flex gap-2.5">
              <span aria-hidden className="text-amber-200">✓</span>
              {line}
            </li>
          ) : null;
        })}
      </ul>

      <WhatsAppLink
        message={`Hi InvitesLK! I'd like the ${plan.name} plan (${formatLkr(currentPrice(plan))}). Our wedding date is: `}
        className={`mt-6 inline-flex min-h-12 items-center justify-center rounded-full border px-6 text-sm font-semibold ${
          plan.highlighted
            ? "border-white bg-white text-slate-900 hover:bg-slate-200"
            : "border-slate-400 text-white hover:border-white"
        }`}
      >
        Choose {plan.name}
      </WhatsAppLink>
    </li>
  );
}

export function Pricing() {
  return (
    <>
      <ul className="mx-auto grid max-w-md gap-10 pt-4 md:max-w-5xl md:grid-cols-3 md:gap-4 lg:gap-6">
        {PLANS.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </ul>

      <PlanComparison
        columns={PLANS.map(({ name, badge, highlighted }) => ({ name, badge, highlighted }))}
        rows={[
          { label: "Price", cells: PLANS.map((p) => formatLkr(currentPrice(p))) },
          ...Object.values(FEATURES).map((feature) => ({ label: feature.label, cells: PLANS.map(feature.cell) })),
        ]}
      />

      <div className="mx-auto mt-12 max-w-2xl">
        <h3 className="text-center text-xl text-white" style={serif}>
          Add-ons
        </h3>
        <ul className="mt-4 divide-y divide-slate-800 text-sm">
          {ADD_ONS.map((addOn) => (
            <li key={addOn.name} className="flex items-baseline justify-between gap-4 py-3">
              <span>{addOn.name}</span>
              <span className="whitespace-nowrap font-medium text-white">
                {addOn.from ? "from " : ""}
                {formatLkr(addOn.price)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-8 text-center text-sm">
        Not sure which one fits?{" "}
        <WhatsAppLink
          message="Hi InvitesLK! I'd like help choosing a plan."
          className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4"
        >
          Ask us on WhatsApp
        </WhatsAppLink>
        .
      </p>
    </>
  );
}
