import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowDownRight, Search, ShoppingBag } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPKR, useCart, useStoreLogo } from "@/lib/store";
import { StoreLayout } from "@/components/store/store-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  const [searchTerm, setSearchTerm] = useState("");
  const [catalogView, setCatalogView] = useState<"all" | "new">("all");

  const { data: cats = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [],
  });
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => (await supabase.from("products").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
  const shown = products.filter((p) => {
    const matchesCategory = !cat || p.category_id === cat;
    const matchesSearch = !normalizedSearch || `${p.name} ${p.description ?? ""}`.toLocaleLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });
  const visibleProducts = catalogView === "new" ? shown.slice(0, 8) : shown;
  const categoryItems = [
    { id: null, name: "All", image: null as string | null },
    ...cats.map((category) => ({
      id: category.id,
      name: category.name,
      image: products.find((p) => p.category_id === category.id && p.image_url)?.image_url ?? null,
    })),
  ];

  return (
    <StoreLayout cart={cart}>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-7 sm:gap-8 sm:py-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12 lg:py-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent sm:text-sm">UTL · Online Store</p>
            <h1 className="mt-3 max-w-[22ch] text-2xl font-semibold leading-[1.14] sm:max-w-[18ch] sm:text-4xl lg:text-5xl">Kids Fashion & Everyday Essentials, Delivered Across Pakistan</h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-primary-foreground/80 sm:mt-4 sm:text-base sm:leading-7">Clothing, accessories and everyday finds for the whole family.</p>
            <Button asChild size="lg" className="mt-5 bg-accent text-accent-foreground hover:bg-accent/90">
              <a href="#products">Shop the collection <ArrowDownRight aria-hidden="true" /></a>
            </Button>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-primary-foreground/75 sm:text-sm">
              <span>Delivery across Pakistan</span>
              <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
              <span>Cash on delivery</span>
            </div>
          </div>

          <div className="overflow-hidden rounded-[8px] border border-primary-foreground/20 bg-primary-foreground/10">
            <video src={heroVideo.url} autoPlay muted loop playsInline preload="metadata" aria-label="UTL Online Store products on display" className="block aspect-video w-full object-cover" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-5 sm:pt-8">
        <div className="relative overflow-hidden rounded-[8px] bg-primary text-primary-foreground">
          <img src={bannerImg} alt="UTL kids fashion, dupatta and essentials" width={1600} height={640} loading="lazy" className="block h-auto w-full" />
          <div className="absolute inset-y-0 left-0 flex w-[62%] flex-col justify-end gap-1 p-3 pb-3 sm:p-4 sm:pb-4 md:w-1/2 md:gap-2 md:p-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent sm:text-xs md:text-sm">Featured collection</p>
            <p className="max-w-[14ch] text-base font-semibold leading-tight sm:text-2xl md:text-4xl">Kids Fashion & Dupatta</p>
            <p className="hidden text-sm text-primary-foreground/80 md:block">Fresh finds · Delivery across Pakistan</p>
          </div>
          {logo && (
            <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center overflow-hidden rounded-md bg-background sm:left-4 sm:top-4 sm:h-11 sm:w-11">
              <img src={logo} alt="UTL logo" className="h-full w-full scale-150 object-contain" />
            </span>
          )}
        </div>
      </div>

      <main id="products" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-7 sm:py-8">
        <div className="mb-4 grid gap-3 sm:mb-5 sm:grid-cols-[minmax(0,1fr)_minmax(240px,360px)] sm:items-end">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">UTL collection</p>
            <h2 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Shop the collection</h2>
          </div>
          <div className="relative min-w-0">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} aria-label="Search products" placeholder="Search products" className="h-11 rounded-[8px] bg-card pl-10" />
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {categoryItems.map((item) => (
            <Button key={item.id ?? "all"} onClick={() => setCat(item.id)}
              variant={cat === item.id ? "default" : "outline"} aria-pressed={cat === item.id}
              className="h-auto min-h-14 min-w-0 justify-start gap-2 rounded-[8px] px-2 py-2 text-left sm:gap-3 sm:px-3">
              {item.image ? (
                <img src={item.image} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-[6px] object-cover" />
              ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[6px] bg-secondary text-secondary-foreground">
                  <ShoppingBag aria-hidden="true" className="h-4 w-4" />
                </span>
              )}
              <span className="min-w-0 truncate">{item.name}</span>
            </Button>
          ))}
        </div>

        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-semibold sm:text-2xl">{catalogView === "new" ? "New arrivals" : "All products"}</h3>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {isLoading ? "Loading…" : `${visibleProducts.length} ${visibleProducts.length === 1 ? "item" : "items"}`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1" role="group" aria-label="Product view">
            <Button onClick={() => setCatalogView("new")} variant={catalogView === "new" ? "default" : "outline"} size="sm" aria-pressed={catalogView === "new"} className="rounded-[8px]">New arrivals</Button>
            <Button onClick={() => setCatalogView("all")} variant={catalogView === "all" ? "default" : "outline"} size="sm" aria-pressed={catalogView === "all"} className="rounded-[8px]">All</Button>
          </div>
        </div>

        {isLoading ? <p className="text-muted-foreground">Loading…</p> : shown.length === 0 ? (
          <p className="rounded-[8px] border border-dashed p-10 text-center text-muted-foreground">
            {searchTerm.trim() ? "No products match that search." : "No products yet."}
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {visibleProducts.map((p, idx) => (
              <article key={p.id} className="group flex min-w-0 flex-col overflow-hidden rounded-[8px] border bg-card transition-shadow duration-200 hover:shadow-md motion-reduce:transition-none">
                <Link to="/product/$id" params={{ id: p.id }} className="relative aspect-square overflow-hidden bg-muted" aria-label={`View ${p.name}`}>
                  {p.image_url && <img src={p.image_url} alt={p.name} width={400} height={400} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" loading={idx < 4 ? "eager" : "lazy"} />}
                  {!p.in_stock && <span className="absolute right-2 top-2 rounded-[6px] bg-background/90 px-2 py-1 text-[10px] font-semibold text-foreground">Sold out</span>}
                </Link>
                <div className="flex flex-1 flex-col p-2.5 sm:p-3">
                  <h3 className="min-h-10 font-sans text-sm font-semibold leading-5"><Link to="/product/$id" params={{ id: p.id }} className="line-clamp-2 hover:underline">{p.name}</Link></h3>
                  {p.description && <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-muted-foreground">{p.description}</p>}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <span className="min-w-0 truncate font-bold text-primary">{formatPKR(Number(p.price))}</span>
                    <Button disabled={!p.in_stock} size="sm"
                      onClick={() => { cart.add({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url }); toast.success("Added to cart"); }}
                      className="h-10 min-w-16 shrink-0 px-3">
                      {p.in_stock ? "Add" : "Sold out"}
                    </Button>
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
