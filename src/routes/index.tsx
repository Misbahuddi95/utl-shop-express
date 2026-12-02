import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatPKR, useCart, useStoreLogo } from "@/lib/store";
import { StoreLayout } from "@/components/store/store-layout";
import { getShareImage } from "@/lib/products.functions";
import heroVideo from "@/assets/utl-store-hero.mp4.asset.json";
import bannerImg from "@/assets/utl-banner.jpg";

export const Route = createFileRoute("/")({
  loader: async () => ({ shareImage: await getShareImage() }),
  head: ({ loaderData }) => ({
    meta: [
      { title: "UTL Online Store | Kids Fashion, Frocks, Hoodies & Dupatta in Pakistan" },
      { name: "description", content: "Shop kids fashion, girls frocks, boys t-shirts, hoodies and dupatta online at UTL Online Store. Easy ordering with delivery across Pakistan." },
      { property: "og:title", content: "UTL Online Store | Kids Fashion, Frocks, Hoodies & Dupatta in Pakistan" },
      { property: "og:description", content: "Shop kids fashion, girls frocks, boys t-shirts, hoodies and dupatta online at UTL Online Store. Easy ordering with delivery across Pakistan." },
      { property: "og:url", content: "https://utl-shop-express.lovable.app/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(loaderData?.shareImage ? [{ property: "og:image", content: loaderData.shareImage }, { name: "twitter:image", content: loaderData.shareImage }] : []),
    ],
    links: [{ rel: "canonical", href: "https://utl-shop-express.lovable.app/" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": "https://utl-shop-express.lovable.app/#organization",
            name: "UTL Online Store",
            url: "https://utl-shop-express.lovable.app/",
          },
          {
            "@type": "WebSite",
            "@id": "https://utl-shop-express.lovable.app/#website",
            name: "UTL Online Store",
            url: "https://utl-shop-express.lovable.app/",
            publisher: { "@id": "https://utl-shop-express.lovable.app/#organization" },
          },
        ],
      }),
    }],
  }),
  component: Store,
});

function Store() {
  const cart = useCart();
  const logo = useStoreLogo();
  const [cat, setCat] = useState<string | null>(null);

  const { data: cats = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [],
  });
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => (await supabase.from("products").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const shown = cat ? products.filter((p) => p.category_id === cat) : products;

  return (
    <StoreLayout cart={cart}>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-8 sm:gap-8 sm:py-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:py-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent sm:text-sm">Online Store</p>
            <h1 className="mt-3 max-w-[16ch] text-3xl font-semibold leading-[1.12] sm:text-4xl lg:text-5xl">Kids Fashion & Everyday Essentials, Delivered Across Pakistan</h1>
            <p className="mt-4 max-w-md text-base leading-7 text-primary-foreground/80 sm:text-lg">Choose items, add them to your cart, and place your order in a minute.</p>
          </div>

          <div className="overflow-hidden rounded-lg border border-primary-foreground/20">
            <video src={heroVideo.url} autoPlay muted loop playsInline preload="metadata" aria-label="UTL Online Store products on display" className="block aspect-video w-full object-cover" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:pt-8">
        <div className="relative overflow-hidden rounded-lg bg-primary text-primary-foreground">
          <img src={bannerImg} alt="UTL kids fashion, dupatta and essentials" width={1600} height={640} loading="lazy" className="block h-auto w-full" />
          <div className="absolute inset-y-0 left-0 flex w-[62%] flex-col justify-end gap-1 p-3 pb-3 sm:p-4 sm:pb-4 md:w-1/2 md:gap-2 md:p-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent sm:text-xs md:text-sm">New Collection</p>
            <p className="max-w-[14ch] text-lg font-semibold leading-tight sm:text-2xl md:text-4xl">Kids Fashion & Dupatta</p>
            <p className="hidden text-sm opacity-80 md:block">Delivery across Pakistan · Cash on delivery</p>
          </div>
          {logo && (
            <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center overflow-hidden rounded-md bg-background sm:left-4 sm:top-4 sm:h-11 sm:w-11">
              <img src={logo} alt="UTL logo" className="h-full w-full scale-150 object-contain" />
            </span>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1">
          {[{ id: null, name: "All" }, ...cats].map((c) => (
            <button key={c.id ?? "all"} onClick={() => setCat(c.id)}
              className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm ${cat === c.id ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>
              {c.name}
            </button>
          ))}
        </div>

        {isLoading ? <p className="text-muted-foreground">Loading…</p> : shown.length === 0 ? (
          <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">No products yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {shown.map((p, idx) => (
              <article key={p.id} className="flex flex-col overflow-hidden rounded-2xl border bg-card">
                <Link to="/product/$id" params={{ id: p.id }} className="aspect-square overflow-hidden bg-muted" aria-label={`View ${p.name}`}>
                  {p.image_url && <img src={p.image_url} alt={p.name} width={400} height={400} className="h-full w-full object-cover transition-transform duration-300 hover:scale-110" loading={idx < 4 ? "eager" : "lazy"} />}
                </Link>
                <div className="flex flex-1 flex-col p-3">
                  <h3 className="font-sans text-sm font-semibold"><Link to="/product/$id" params={{ id: p.id }}>{p.name}</Link></h3>
                  {p.description && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.description}</p>}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="font-bold text-primary">{formatPKR(Number(p.price))}</span>
                    <button disabled={!p.in_stock}
                      onClick={() => { cart.add({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url }); toast.success("Added to cart"); }}
                      className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground disabled:opacity-40">
                      {p.in_stock ? "Add" : "Sold out"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

    </StoreLayout>
  );
}
