import PlanCheckout from '@/components/payments/PlanCheckout';
import { formatPrice, isPaidPlan, prices, type ProductId } from '@/lib/payments/catalog';
import type { Plan } from '@/lib/pbtaas';
import { Journey, PlanArt } from './art';

/** Trial and paid plans for any product page. A priced plan gets a Buy button. */
export default function Plans({ product, plans, plain }: { product: ProductId; plans: Plan[]; plain?: boolean }) {
  return (
    <section className="pbt-sec" id="plans">
      <div className="wrap">
        <h2>Start free, then choose your plan</h2>
        {!plain && <Journey />}
        <div className="pbt-plans">
          {plans.map((p, i) => {
            const amount = isPaidPlan(p.id) ? prices[product][p.id] : null;
            return (
              <article key={p.id} className={`pbt-plan${p.id === 'trial' ? ' pbt-deep' : ''}`} data-plan={p.id}>
                {!plain && <PlanArt stage={i} />}
                <h3>{p.name}</h3>
                <p className="pbt-price">{amount ? formatPrice(amount) : p.price}</p>
                <p>{p.note}</p>
                {p.features.length > 0 && (
                  <ul>
                    {p.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                )}
                {isPaidPlan(p.id) && amount ? (
                  <PlanCheckout product={product} plan={p.id} label={`Buy ${p.name}`} />
                ) : (
                  <a className={`btn ${p.id === 'trial' ? 'btn-lime' : 'btn-ghost'}`} href="#start" data-pick-plan={p.id}>
                    {p.id === 'trial' ? 'Start free trial' : `Ask about ${p.name}`}
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
