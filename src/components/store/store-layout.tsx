import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ShoppingBag, X, Minus, Plus, CreditCard } from "lucide-react";
import { createCardCheckout } from "@/lib/shopify";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-2.5">
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="UTL Store home">
            {logo ? (
              <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-card">
                <img src={logo} alt="UTL logo" className="h-full w-full scale-150 object-contain" />
              </span>
            ) : (
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary font-display text-sm font-bold text-primary-foreground">UTL</span>
            )}
            <span className="truncate font-display text-xl font-semibold sm:text-2xl">UTL Store</span>
          </Link>
          <Button onClick={() => { toast.dismiss(); setOpen(true); setStep("cart"); }} className="relative h-11 w-11 rounded-[8px] p-0" aria-label={`Cart${count > 0 ? `, ${count} items` : ""}`}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-accent-foreground">{count}</span>}
          </Button>
        </div>
      </header>

      {children}
      <footer className="border-t bg-card/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:py-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="UTL Store home">
            {logo ? (
              <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-background">
                <img src={logo} alt="UTL logo" className="h-full w-full scale-150 object-contain" />
              </span>
            ) : (
              <span className="grid h-10 w-10 place-items-center rounded-[8px] bg-primary font-display text-xs font-bold text-primary-foreground">UTL</span>
            )}
              <span className="font-display text-lg font-semibold text-foreground">UTL Store</span>
            </Link>
            <span className="hidden text-xs text-muted-foreground sm:inline">Style for everyday life</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t pt-4 text-xs text-muted-foreground sm:border-0 sm:pt-0">
            <span>© UTL Store</span>
            <Link to="/portal" className="font-medium text-foreground underline-offset-4 hover:underline">Sell on UTL</Link>
          </div>
        </div>
      </footer>

      {open && (
        <div className="fixed inset-0 z-30 flex justify-end bg-foreground/40" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="cart-title" className="flex h-full min-h-0 w-full max-w-md flex-col border-l bg-background" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b p-4">
              <h2 id="cart-title" className="font-display text-xl font-semibold">{step === "checkout" ? "Your details" : step === "done" ? "Thank you!" : "Your cart"}</h2>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close cart"><X /></Button>
            </div>
            {step === "done" ? (
              <div className="p-6 text-center">
                <p>Your order has been placed. We will contact you soon to confirm.</p>
                <Button onClick={() => setOpen(false)} className="mt-6 rounded-[8px]">Continue shopping</Button>
              </div>
            ) : step === "checkout" ? (
              <form onSubmit={placeOrder} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
                <Input name="name" required maxLength={200} placeholder="Full name" autoComplete="name" className="h-11 rounded-[8px] bg-card" />
                <Input name="phone" required minLength={5} maxLength={30} placeholder="Phone number" autoComplete="tel" className="h-11 rounded-[8px] bg-card" />
                <Input name="email" type="email" required maxLength={255} placeholder="Email (for order updates)" autoComplete="email" className="h-11 rounded-[8px] bg-card" />
                <textarea name="address" required minLength={3} maxLength={1000} placeholder="Delivery address" rows={3} autoComplete="street-address" className="w-full rounded-[8px] border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                <textarea name="notes" maxLength={1000} placeholder="Notes (optional)" rows={2} className="w-full rounded-[8px] border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                <p className="rounded-[8px] bg-muted p-3 text-sm">Total: <b>{formatPKR(cartTotal(cart.items))}</b> · Cash on delivery</p>
                <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep("cart")} className="h-11 rounded-[8px]">Back</Button>
                  <Button disabled={sending} className="h-11 rounded-[8px]">{sending ? "Placing…" : "Place order"}</Button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {cart.items.length === 0 && <p className="text-muted-foreground">Your cart is empty.</p>}
                  {cart.items.map((i) => (
                    <div key={i.id} className="flex items-center gap-3">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[8px] bg-muted">{i.image_url && <img src={i.image_url} alt={i.name} className="h-full w-full object-cover" />}</div>
                      <div className="min-w-0 flex-1"><p className="line-clamp-2 text-sm font-medium">{i.name}</p><p className="mt-1 text-xs text-muted-foreground">{formatPKR(i.price)}</p></div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button variant="outline" size="icon" onClick={() => cart.setQty(i.id, i.qty - 1)} className="h-10 w-10 rounded-[8px]" aria-label={`Decrease ${i.name} quantity`}><Minus className="h-3 w-3" /></Button>
                        <span className="w-5 text-center text-sm">{i.qty}</span>
                        <Button variant="outline" size="icon" onClick={() => cart.setQty(i.id, i.qty + 1)} className="h-10 w-10 rounded-[8px]" aria-label={`Increase ${i.name} quantity`}><Plus className="h-3 w-3" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t p-4">
                  <div className="mb-3 flex items-center justify-between border-b pb-3 font-semibold"><span>Total</span><span>{formatPKR(cartTotal(cart.items))}</span></div>
                  <Button disabled={!cart.items.length} onClick={() => setStep("checkout")} className="h-12 w-full rounded-[8px]">Cash on delivery</Button>
                  <Button variant="outline" disabled={!cart.items.length || paying} onClick={payByCard} className="mt-2 h-12 w-full rounded-[8px] border-primary text-primary">
                    <CreditCard className="h-4 w-4" />{paying ? "Opening secure payment…" : "Pay by credit / debit card"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
