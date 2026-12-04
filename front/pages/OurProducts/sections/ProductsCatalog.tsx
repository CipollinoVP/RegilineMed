import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import { Link } from "@/components/common/Link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import RequestForm from "@/components/common/RequestForm";
import ProductThumbLink from "@/components/common/ProductThumbLink";
import { useStaggerReveal } from "@/hooks/useStaggerReveal";
import {
  getProducts,
  mediaUrl,
  productUrl,
  type ProductListItem,
  type ProductType,
} from "@/lib/api";

type Filter = "all" | "analyzers" | "reagents";

const FILTER_TO_TYPE: Record<Exclude<Filter, "all">, ProductType> = {
  analyzers: "analyzer",
  reagents: "reagent",
};

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "analyzers", label: "Анализаторы" },
  { value: "reagents", label: "Реагенты" },
];

function parseFilter(value: string | null): Filter {
  return value === "analyzers" || value === "reagents" ? value : "all";
}

function moveQuoteGlow(event: PointerEvent<HTMLButtonElement>) {
  if (event.pointerType === "touch") return;

  const button = event.currentTarget;
  const { left, top } = button.getBoundingClientRect();
  button.style.setProperty("--quote-glow-x", `${event.clientX - left}px`);
  button.style.setProperty("--quote-glow-y", `${event.clientY - top}px`);
}

export default function ProductsCatalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = parseFilter(searchParams.get("category"));

  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Скользящая подложка фильтра: положение и ширина активной кнопки
  const filterRef = useRef<HTMLDivElement | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const group = filterRef.current;
    if (!group) return;
    const measure = () => {
      const active = group.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (active) setPill({ left: active.offsetLeft, width: active.offsetWidth });
    };
    measure();
    // пересчёт при изменении размеров (шрифт подгрузился, поворот телефона и т.п.)
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(group);
    return () => ro?.disconnect();
  }, [filter]);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");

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
  }, [reloadKey]);

  const filteredProducts = useMemo(
    () =>
      filter === "all"
        ? products
        : products.filter((p) => p.type_product === FILTER_TO_TYPE[filter]),
    [products, filter]
  );

  // Карточки появляются по очереди; при смене фильтра — заново
  const gridRef = useStaggerReveal<HTMLDivElement>([filteredProducts, loading]);

  const setFilter = (value: Filter) => {
    const next = new URLSearchParams(searchParams);
    if (value === "all") next.delete("category");
    else next.set("category", value);
    setSearchParams(next, { replace: true });
  };

  const openQuoteModal = (productName: string) => {
    setSelectedProduct(productName);
    setModalOpen(true);
  };

  return (
    <section
      id="каталог-товаров"
      data-nav="light"
      className="relative overflow-x-clip bg-background/60 py-16 text-foreground md:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col items-center text-center">

          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Каталог оборудования
          </span>

          <h1 className="mt-2 text-balance text-3xl font-medium tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-[2.75rem]">
            Наша продукция
          </h1>

          <p className="mt-3 max-w-2xl text-balance text-base text-muted-foreground md:text-lg">
            Сертифицированные приборы и диагностические системы для клинических исследований.
          </p>

        </div>


        {/* Фильтр прилипает под плавающей шапкой (--header-height) на всю длину каталога */}
        <div className="sticky top-[var(--header-height)] z-30 mt-8 flex justify-center py-2">
          <div
            ref={filterRef}
            className="relative inline-flex items-center rounded-full border border-border/60 bg-background/70 p-1 shadow-lg supports-[backdrop-filter]:backdrop-blur-md"
            role="group"
            aria-label="Фильтр каталога"
          >
            {/* Золотая капсула переезжает под выбранный вариант */}
            {pill && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-(--catalog-filter-selected) shadow-sm transition-[transform,width] duration-[450ms] ease-[cubic-bezier(0.625,0.05,0,1)] motion-reduce:transition-none"
                style={{ width: pill.width, transform: `translateX(${pill.left}px)` }}
              />
            )}
            {FILTERS.map(({ value, label }) => (
              <Button
                key={value}
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={`relative z-10 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 hover:bg-transparent dark:hover:bg-transparent ${
                  filter === value
                    ? `text-(color:--catalog-filter-selected-text) hover:text-(color:--catalog-filter-selected-text) ${pill ? "" : "bg-(--catalog-filter-selected)"}`
                    : "text-foreground hover:text-(color:--primary)"
                }`}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="mt-16 flex items-center justify-center gap-3 text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
            <span className="text-sm">Загрузка каталога...</span>
          </div>
        ) : error ? (
          <div className="mt-16 flex flex-col items-center gap-3 text-center">
            <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">Не удалось загрузить каталог.</p>
            <Button variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
              Повторить попытку
            </Button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <p className="mt-16 text-center text-sm text-muted-foreground">
            В этом разделе пока нет товаров.
          </p>
        ) : (
          <div ref={gridRef} data-dim-group className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, idx) => (
              <article
                key={`${product.type_product}-${product.id}`}
                data-index={idx}
                data-reveal
                data-dim-item
                data-product-card
                className="product-card-beige group flex flex-col justify-between rounded-[50px] border p-6 shadow-md"
              >
                <div className="flex flex-col items-start">
                  {/* Название — в капсуле, под ним тип товара */}
                  <h2 className="self-center text-center rounded-full border border-(--pc-pill-border) bg-(--pc-pill-bg) px-5 py-2 text-lg font-medium leading-snug tracking-tight text-(--pc-ink) md:text-xl">
                    {product.name}
                  </h2>

                  <span className="mt-3 block self-center px-1 text-center text-xs font-semibold uppercase tracking-[0.08em] text-(--pc-ink-soft)">
                    {product.type_product === "analyzer" ? "Анализатор" : "Реагент"}
                  </span>

                  {product.photo && (
                    <ProductThumbLink
                      to={productUrl(product.type_product, product.id)}
                      src={mediaUrl(product.photo)}
                      alt={product.name}
                      variant={product.type_product}
                      className="mt-4"
                    />
                  )}

                  {product.announce && (
                    <p className="mt-4 px-1 text-sm leading-relaxed text-(--pc-ink-soft)">
                      {product.announce}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                  <Button variant="darkOutline" size="sm" asChild className="flex-1 min-w-[110px] rounded-full">
                    <Link to={productUrl(product.type_product, product.id)}>Подробнее</Link>
                  </Button>

                  <Button
                    variant="dark"
                    size="sm"
                    onClick={() => openQuoteModal(product.name)}
                    onPointerEnter={moveQuoteGlow}
                    onPointerMove={moveQuoteGlow}
                    className="product-quote-button flex-1 min-w-[130px] rounded-full"
                  >
                    Запросить КП
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-medium text-foreground">
              Запрос коммерческого предложения
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Заполните форму для получения официальной спецификации и цен.
            </DialogDescription>
          </DialogHeader>
          {modalOpen && (
            <RequestForm
              key={selectedProduct}
              source="product"
              idPrefix="catalog-quote"
              product={selectedProduct}
              withOrganization
              organizationRequired
              commentaryLabel="Требуемая комплектация и комментарий"
              commentaryPlaceholder="Укажите ожидаемый объем тестов и требуемые аналитические панели..."
              successText="Спасибо! Коммерческое предложение будет подготовлено и направлено вам."
              onClose={() => setModalOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
