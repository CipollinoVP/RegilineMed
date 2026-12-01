import { useEffect, useMemo, useState } from "react";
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

export default function ProductsCatalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = parseFilter(searchParams.get("category"));

  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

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
          <div aria-hidden="true" className="mb-3 h-[1px] w-12 bg-border" />

          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Каталог оборудования
          </span>

          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-[2.75rem]">
            Наша продукция
          </h1>

          <p className="mt-3 max-w-2xl text-balance text-base text-muted-foreground md:text-lg">
            Сертифицированные приборы и диагностические системы для клинических исследований.
          </p>

          <div className="mt-8 inline-flex items-center rounded-md bg-muted p-1" role="group" aria-label="Фильтр каталога">
            {FILTERS.map(({ value, label }) => (
              <Button
                key={value}
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={`rounded px-4 py-2 text-sm font-medium transition-colors ${
                  filter === value
                    ? "bg-primary text-primary-foreground shadow-xs hover:bg-primary hover:text-primary-foreground"
                    : "text-foreground hover:text-primary"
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
          <div ref={gridRef} data-dim-group className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, idx) => (
              <article
                key={`${product.type_product}-${product.id}`}
                data-index={idx}
                data-reveal
                data-dim-item
                data-product-card
                className="group flex flex-col justify-between rounded-[50px] border border-border/80 bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  {product.photo && (
                    <ProductThumbLink
                      to={productUrl(product.type_product, product.id)}
                      src={mediaUrl(product.photo)}
                      alt={product.name}
                    />
                  )}

                  <span className="mt-5 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {product.type_product === "analyzer" ? "Анализатор" : "Реагент"}
                  </span>

                  <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground md:text-xl">
                    {product.name}
                  </h2>

                  {product.announce && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {product.announce}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                  <Button variant="outline" size="sm" asChild className="flex-1 min-w-[110px]">
                    <Link to={productUrl(product.type_product, product.id)}>Подробнее</Link>
                  </Button>

                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => openQuoteModal(product.name)}
                    className="flex-1 min-w-[130px]"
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
            <DialogTitle className="text-xl font-semibold text-foreground">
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
