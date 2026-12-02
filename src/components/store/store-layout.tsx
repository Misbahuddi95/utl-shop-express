import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ShoppingBag, X, Minus, Plus, CreditCard } from "lucide-react";
import { createCardCheckout } from "@/lib/shopify";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cartTotal, formatPKR, useCart, useStoreLogo } from "@/lib/store";

export function StoreLayout({ cart, children }: { cart: ReturnType<typeof useCart>; children: ReactNode }) {
  const logo = useStoreLogo();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"cart" | "checkout" | "done">("cart");
  const [sending, setSending] = useState(false);
  const count = cart.items.reduce((s, i) => s + i.qty, 0);

  const [paying, setPaying] = useState(false);
  async function payByCard() {
    // Open the tab synchronously so mobile browsers don't block it, then point it at Shopify checkout.
    const tab = window.open("", "_blank");
    setPaying(true);
    try {
      const r = await createCardCheckout(cart.items);
      if ("missing" in r) {
        tab?.close();
        toast.error(`Card payment isn't available yet for: ${r.missing.join(", ")}. Please use cash on delivery.`);
        return;
      }
      if (tab) tab.location.href = r.url;
      else window.open(r.url, "_blank");
    } catch (err) {
      tab?.close();
      toast.error(err instanceof Error ? err.message : "Card payment could not start.");
    } finally {
      setPaying(false);
    }
  }

  async function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSending(true);
    const { error } = await supabase.from("orders").insert({
      customer_name: String(f.get("name")).trim(),
      phone: String(f.get("phone")).trim(),
      customer_email: String(f.get("email")).trim().toLowerCase(),
      address: String(f.get("address")).trim(),
      notes: String(f.get("notes") || "").trim() || null,
      items: cart.items,
      total: cartTotal(cart.items),
    });
    setSending(false);
    if (error) { toast.error("Order could not be placed. Please check your details."); return; }
    cart.clear();
    setStep("done");
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
          <Link to="/" className="flex items-center gap-3" aria-label="UTL Store home">
            {logo ? (
              <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-card">
                <img src={logo} alt="UTL logo" className="h-full w-full scale-150 object-contain" />
              </span>
            ) : (
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary font-display text-sm font-bold text-primary-foreground">UTL</span>
            )}
            <span className="font-display text-xl font-semibold sm:text-2xl">UTL Store</span>
          </Link>
          <button onClick={() => { setOpen(true); setStep("cart"); }} className="relative grid h-11 w-11 place-items-center rounded-lg bg-primary text-primary-foreground" aria-label="Cart">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-accent-foreground">{count}</span>}
          </button>
        </div>
      </header>

      {children}
      <footer className="border-t bg-background">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row">
          <Link to="/" className="flex items-center gap-3" aria-label="UTL Store home">
            {logo ? (
              <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-card">
                <img src={logo} alt="UTL logo" className="h-full w-full scale-150 object-contain" />
              </span>
            ) : (
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary font-display text-xs font-bold text-primary-foreground">UTL</span>
            )}
            <span className="font-display text-lg font-semibold text-foreground">UTL Store</span>
          </Link>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>© UTL Store</span>
            <Link to="/portal" className="underline underline-offset-4">Sell on UTL</Link>
          </div>
        </div>
      </footer>

      {open && (
        <div className="fixed inset-0 z-30 flex justify-end bg-foreground/40" onClick={() => setOpen(false)}>
          <div className="flex h-full w-full max-w-md flex-col bg-background" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-xl font-semibold">{step === "checkout" ? "Your details" : step === "done" ? "Thank you!" : "Your cart"}</h2>
              <button onClick={() => setOpen(false)} aria-label="Close"><X /></button>
            </div>
            {step === "done" ? (
              <div className="p-6 text-center">
                <p>Your order has been placed. We will contact you soon to confirm.</p>
                <button onClick={() => setOpen(false)} className="mt-6 rounded-full bg-primary px-6 py-2 text-primary-foreground">Continue shopping</button>
              </div>
            ) : step === "checkout" ? (
              <form onSubmit={placeOrder} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
                <input name="name" required maxLength={200} placeholder="Full name" className="rounded-lg border bg-card px-3 py-2" />
                <input name="phone" required minLength={5} maxLength={30} placeholder="Phone number" className="rounded-lg border bg-card px-3 py-2" />
                <input name="email" type="email" required maxLength={255} placeholder="Email (for order updates)" className="rounded-lg border bg-card px-3 py-2" />
                <textarea name="address" required minLength={3} maxLength={1000} placeholder="Delivery address" rows={3} className="rounded-lg border bg-card px-3 py-2" />
                <textarea name="notes" maxLength={1000} placeholder="Notes (optional)" rows={2} className="rounded-lg border bg-card px-3 py-2" />
                <p className="text-sm">Total: <b>{formatPKR(cartTotal(cart.items))}</b> · Cash on delivery</p>
                <div className="mt-auto flex gap-2">
                  <button type="button" onClick={() => setStep("cart")} className="flex-1 rounded-full border py-2.5">Back</button>
                  <button disabled={sending} className="flex-1 rounded-full bg-primary py-2.5 font-semibold text-primary-foreground disabled:opacity-50">{sending ? "Placing…" : "Place order"}</button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {cart.items.length === 0 && <p className="text-muted-foreground">Your cart is empty.</p>}
                  {cart.items.map((i) => (
                    <div key={i.id} className="flex items-center gap-3">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">{i.image_url && <img src={i.image_url} alt="" className="h-full w-full object-cover" />}</div>
                      <div className="flex-1"><p className="text-sm font-medium">{i.name}</p><p className="text-xs text-muted-foreground">{formatPKR(i.price)}</p></div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => cart.setQty(i.id, i.qty - 1)} className="rounded-full border p-1" aria-label="Less"><Minus className="h-3 w-3" /></button>
                        <span className="w-5 text-center text-sm">{i.qty}</span>
                        <button onClick={() => cart.setQty(i.id, i.qty + 1)} className="rounded-full border p-1" aria-label="More"><Plus className="h-3 w-3" /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t p-4">
                  <div className="mb-3 flex justify-between font-semibold"><span>Total</span><span>{formatPKR(cartTotal(cart.items))}</span></div>
                  <button disabled={!cart.items.length} onClick={() => setStep("checkout")} className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-40">Cash on delivery</button>
                  <button disabled={!cart.items.length || paying} onClick={payByCard} className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border-2 border-primary py-3 font-semibold text-primary disabled:opacity-40">
                    <CreditCard className="h-4 w-4" />{paying ? "Opening secure payment…" : "Pay by credit / debit card"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
