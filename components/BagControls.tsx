"use client";

import { useState, useTransition } from "react";
import { applyCoupon, changeQuantity, goToCheckout } from "@/app/actions";

export function QuantityControls({ lineId, quantity, title }: { lineId: string; quantity: number; title: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const set = (q: number) =>
    startTransition(async () => {
      const res = await changeQuantity(lineId, q);
      setError(res.ok ? null : res.error);
    });

  return (
    <div className="line-controls" aria-busy={pending}>
      <div className="qty">
        <button type="button" onClick={() => set(quantity - 1)} disabled={pending} aria-label={`One fewer ${title}`}>
          −
        </button>
        <span aria-live="polite">{quantity}</span>
        <button type="button" onClick={() => set(quantity + 1)} disabled={pending} aria-label={`One more ${title}`}>
          +
        </button>
      </div>
      <button
        type="button"
        className="u link-button"
        onClick={() => set(0)}
        disabled={pending}
        aria-label={`Remove ${title}`}
      >
        Remove
      </button>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}

export function CouponForm({ applied }: { applied: { code: string; applicable: boolean }[] }) {
  const [pending, startTransition] = useTransition();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const active = applied.filter((c) => c.applicable);

  return (
    <div className="coupon">
      {active.map((c) => (
        <p key={c.code} className="coupon-applied">
          <span>
            Code <strong>{c.code}</strong> applied
          </span>
          <button
            type="button"
            className="u link-button"
            disabled={pending}
            aria-label={`Remove code ${c.code}`}
            onClick={() => startTransition(async () => void (await applyCoupon("")))}
          >
            Remove
          </button>
        </p>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!code.trim()) return;
          startTransition(async () => {
            const res = await applyCoupon(code);
            setError(res.ok ? null : res.error);
            if (res.ok) setCode("");
          });
        }}
      >
        <label htmlFor="coupon">Coupon code</label>
        <div className="line-input">
          <input
            id="coupon"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
          />
          <button type="submit" disabled={pending}>
            {pending ? "Applying…" : "Apply"}
          </button>
        </div>
        {error && <p className="form-error">{error}</p>}
      </form>
    </div>
  );
}

export function CheckoutButton() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        className="btn btn-block"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await goToCheckout();
            if (res && !res.ok) setError(res.error);
          })
        }
      >
        {pending ? "Opening checkout…" : "Go to checkout"}
      </button>
      {error && <p className="form-error">{error}</p>}
    </>
  );
}
