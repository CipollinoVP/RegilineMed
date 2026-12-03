import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle, Loader2, Search } from "lucide-react";
import { Link } from "@/components/common/Link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStaggerReveal } from "@/hooks/useStaggerReveal";
import { THUMB_PADDING } from "@/components/common/ProductThumbLink";
import {
  getProducts,
  mediaUrl,
  productUrl,
  type ProductListItem,
} from "@/lib/api";

function normalize(text: string): string {
  return text.toLowerCase().replace(/ё/g, "е");
}

export default function SearchResults() {
  const { query = "" } = useParams();
  const navigate = useNavigate();
  const searchPhrase = query.trim();

  const [input, setInput] = useState(searchPhrase);
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => setInput(searchPhrase), [searchPhrase]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    getProducts()
      .then((items) => !cancelled && setProducts(items))
      .catch(() => !cancelled && setError(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const results = useMemo(() => {
    const words = normalize(searchPhrase).split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    return products.filter((p) => {
      const haystack = normalize(`${p.name} ${p.announce}`);
      return words.every((w) => haystack.includes(w));
    });
  }, [products, searchPhrase]);

  const gridRef = useStaggerReveal<HTMLDivElement>([results, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (q) navigate(`/search/${encodeURIComponent(q)}`);
  };

  return (
    <section
      id="search-template-section"
      data-nav="light"
      className="bg-background/60 text-foreground py-12 md:py-20"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <header className="mb-10 md:mb-14">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            {searchPhrase ? (
              <>
                <span>Результаты поиска: </span>
                <span className="text-muted-foreground font-normal">«{searchPhrase}»</span>
              </>
            ) : (
              <span>Поиск по каталогу</span>
            )}
          </h1>

          <form onSubmit={handleSubmit} role="search" className="mt-6 flex w-full max-w-md gap-2.5">
            <label htmlFor="search-page-input" className="sr-only">
              Поиск по каталогу
            </label>
            <Input
              id="search-page-input"
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Поиск анализаторов, реагентов..."
              autoComplete="off"
              className="h-11 bg-card"
            />
            <Button type="submit" className="h-11 rounded-full px-5">
              <Search className="size-4" aria-hidden="true" />
              <span>Найти</span>
            </Button>
          </form>
        </header>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-12 text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
            <span className="text-sm">Поиск...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">Не удалось выполнить поиск. Попробуйте позже.</p>
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-md border border-border bg-card p-12 text-center max-w-xl mx-auto shadow-xs">
            <h2 className="text-xl font-medium text-foreground tracking-tight mb-2">Ничего не найдено</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              {searchPhrase
                ? <>По запросу <span className="font-medium text-foreground">«{searchPhrase}»</span> товаров не найдено. Попробуйте изменить формулировку.</>
                : "Введите запрос, чтобы найти товар."}
            </p>
            <Button asChild variant="outline" className="rounded-full px-5">
              <Link to="/наша-продукция">Перейти в каталог</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            <p className="text-sm text-muted-foreground">
              Найдено товаров: <span className="text-foreground font-medium">{results.length}</span>
            </p>
            <div ref={gridRef} data-dim-group className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((p) => (
                <Link
                  key={`${p.type_product}-${p.id}`}
                  data-reveal
                  data-dim-item
                  data-product-card
                  to={productUrl(p.type_product, p.id)}
                  className="product-card-beige group flex flex-col rounded-[50px] border p-6 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--pc-ink)/70"
                >
                  {/* Название — в капсуле, под ним тип товара */}
                  <h2 className="self-center text-center rounded-full border border-(--pc-pill-border) bg-(--pc-pill-bg) px-5 py-2 text-lg font-semibold leading-snug tracking-tight text-(--pc-ink) md:text-xl decoration-(--pc-ink)/60 underline-offset-4 group-hover:underline">
                    {p.name}
                  </h2>
                  <span className="mt-3 self-center px-1 text-center text-xs font-semibold uppercase tracking-[0.08em] text-(--pc-ink-soft)">
                    {p.type_product === "analyzer" ? "Анализатор" : "Реагент"}
                  </span>
                  {p.photo && (
                    <div className={`product-thumb mt-4 w-full aspect-[4/3] overflow-hidden rounded-[26px] ${THUMB_PADDING[p.type_product]}`}>
                      <img
                        src={mediaUrl(p.photo)}
                        alt={p.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  {p.announce && (
                    <p className="mt-4 px-1 text-sm text-(--pc-ink-soft) leading-relaxed line-clamp-3">{p.announce}</p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
