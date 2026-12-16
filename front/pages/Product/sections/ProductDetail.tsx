import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button, SpotlightButton } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Link } from "@/components/common/Link";
import RequestForm from "@/components/common/RequestForm";
import ProductGallery from "@/components/common/ProductGallery";
import ProductLabel from "@/components/common/ProductLabel";
import orderIcon from "@/assets/order.png";
import {
  getProduct,
  mediaUrl,
  safeExternalUrl,
  safeVideoUrl,
  type ProductDetail as ProductData,
  type ProductType,
  type TableData,
} from "@/lib/api";

interface ProductDetailProps {
  className?: string;
}

function DataTable({ title, rows }: { title: string; rows?: TableData }) {
  if (!rows || rows.length === 0) return null;

  // Строки, где во всех ячейках один и тот же текст, сводим в одну ячейку
  const normalized = rows
    .map((row) => {
      const cells = row.map((c) => String(c ?? "").trim());
      const filled = cells.filter(Boolean);
      return filled.length > 1 && filled.every((c) => c === filled[0]) ? [filled[0]] : cells;
    })
    .filter((row) => row.some(Boolean));
  if (normalized.length === 0) return null;

  const width = Math.max(...normalized.map((r) => r.filter(Boolean).length));

  const heading = (
    <>
      <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-foreground mb-5">{title}</h2>
    </>
  );

  // Одна колонка — это просто перечень: выводим нумерованным списком.
  // Первая строка — заголовок таблицы, он дублирует название раздела, поэтому его пропускаем.
  if (width <= 1) {
    const items = (normalized.length > 1 ? normalized.slice(1) : normalized)
      .map((row) => row.find(Boolean) || "")
      .filter(Boolean);
    if (items.length === 0) return null;
    return (
      <section className="mt-12">
        {heading}
        <ol className="max-w-prose space-y-3 rounded-[50px] border border-border bg-card px-8 py-8 sm:px-10 sm:py-9 text-base text-foreground">
          {items.map((item, i) => (
            <li key={i} className="flex gap-3 leading-relaxed">
              <span className="shrink-0 min-w-6 text-right font-semibold text-primary tabular-nums">{i + 1}.</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const [header, ...body] = normalized;
  // Таблица из одной строки — показываем её как данные без заголовка
  const hasHeader = body.length > 0;
  const bodyRows = hasHeader ? body : normalized;

  return (
    <section className="mt-12">
      {heading}
      <div className="rounded-[50px] border border-border bg-card p-3 sm:p-4">
        <div className="overflow-x-auto rounded-[36px]">
        <table className="w-full text-sm">
          {hasHeader && (
            <thead className="bg-muted/60">
              <tr>
                {header.map((cell, i) => (
                  <th key={i} scope="col" className="px-4 py-3 text-left font-semibold text-foreground align-top">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-border/60">
            {bodyRows.map((row, r) => (
              <tr key={r}>
                {row.length === 1 && width > 1 ? (
                  <td colSpan={width} className="px-4 py-3 align-top text-foreground">
                    {row[0]}
                  </td>
                ) : (
                  row.map((cell, c) => (
                    <td
                      key={c}
                      className={`px-4 py-3 align-top ${c === 0 ? "text-muted-foreground font-medium" : "text-foreground"}`}
                    >
                      {cell}
                    </td>
                  ))
                )}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </section>
  );
}

function VideoBlock({ title, src, productName }: { title: string; src: string; productName: string }) {
  return (
    <section className="mt-12">
      <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-foreground mb-5">{title}</h2>
      <div className="max-w-4xl rounded-[50px] border border-border bg-card p-2 sm:p-3 shadow-sm">
        <div className="relative aspect-video overflow-hidden rounded-[40px] bg-black">
          {/* Код вставки плеера Yandex Cloud Video */}
          <iframe
            src={src}
            title={`${title}: ${productName}`}
            className="absolute inset-0 h-full w-full"
            frameBorder={0}
            scrolling="no"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; fullscreen; encrypted-media; accelerometer; gyroscope; picture-in-picture; clipboard-write; web-share; screen-wake-lock"
          />
        </div>
      </div>
    </section>
  );
}

function TextBlock({ title, text, className = "mt-12" }: { title: string; text?: string; className?: string }) {
  if (!text) return null;
  return (
    <section className={className}>
      <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-foreground mb-4">{title}</h2>
      <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-line max-w-prose">{text}</p>
    </section>
  );
}

/** Небольшая карточка со ссылкой на приказ; без ссылки не показывается. */
function OrderCard({ url, title }: { url: string; title: string | null }) {
  return (
    <aside className="flex items-center gap-4 rounded-[50px] border border-border bg-card text-card-foreground px-6 py-5 sm:px-8 shadow-sm">
      {/* Иконка приказа: картинка чёрная, поэтому выводим её маской, окрашенной в золотой цвет сайта */}
      <span
        role="img"
        aria-label="Приказ"
        className="flex size-14 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10"
      >
        <span
          aria-hidden="true"
          className="size-8 bg-current text-primary"
          style={{
            WebkitMaskImage: `url(${orderIcon})`,
            maskImage: `url(${orderIcon})`,
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
            WebkitMaskSize: "contain",
            maskSize: "contain",
          }}
        />
      </span>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="min-w-0 text-base leading-relaxed text-primary no-underline break-words transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
      >
        {title || "Открыть приказ"}
      </a>
    </aside>
  );
}

function parseType(value: string | null): ProductType | null {
  return value === "analyzer" || value === "reagent" ? value : null;
}

export default function ProductDetail({ className }: ProductDetailProps) {
  const [searchParams] = useSearchParams();
  const type = parseType(searchParams.get("type"));
  const idParam = Number(searchParams.get("id"));
  const id = Number.isInteger(idParam) && idParam > 0 ? idParam : null;

  const [product, setProduct] = useState<ProductData | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "notfound" | "error">("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!type || !id) {
      setStatus("notfound");
      return;
    }
    let cancelled = false;
    setStatus("loading");
    getProduct(type, id)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setStatus("ok");
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus(err?.response?.status === 404 ? "notfound" : "error");
      });
    return () => {
      cancelled = true;
    };
  }, [type, id, reloadKey]);

  const wrapper = `relative w-full text-foreground py-16 sm:py-20 lg:py-24 overflow-x-clip ${className || ""}`;

  if (status === "loading") {
    return (
      <section id="товар" className={wrapper}>
        <div className="flex items-center justify-center gap-3 text-muted-foreground py-20">
          <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
          <span className="text-sm">Загрузка товара...</span>
        </div>
      </section>
    );
  }

  if (status !== "ok" || !product) {
    return (
      <section id="товар" className={wrapper}>
        <div className="mx-auto max-w-xl px-4 py-16 flex flex-col items-center text-center gap-4">
          <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
          <p className="text-base text-muted-foreground">
            {status === "notfound" ? "Товар не найден." : "Не удалось загрузить товар."}
          </p>
          <div className="flex gap-3">
            {status === "error" && (
              <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
                Повторить попытку
              </Button>
            )}
            <Button asChild>
              <Link to="/наша-продукция">В каталог</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const isAnalyzer = product.type_product === "analyzer";
  // Титульное фото первым, затем дополнительные (без повторов)
  const images = [...new Set([product.photo, ...(product.add_photo || [])].filter(Boolean))].map((p) => mediaUrl(p));
  const videoUrl = safeVideoUrl(product.video);
  const orderUrl = safeExternalUrl(product.order_url);
  // С карточкой приказа описание встаёт в левую колонку под галерею, а карточка —
  // в правую под основную карточку, поэтому по высоте они могут идти рядом.
  const sideBySide = Boolean(orderUrl) && images.length > 0;

  return (
    <section id="товар" data-nav="light" className={wrapper}>
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {images.length > 0 && (
            <div className="lg:col-span-7">
              <ProductGallery images={images} alt={product.name} />
            </div>
          )}

          <div
            className={`${images.length > 0 ? "lg:col-span-5" : "lg:col-span-12"} ${
              sideBySide ? "lg:col-start-8 lg:row-span-2 lg:row-start-1" : ""
            } flex flex-col gap-6`}
          >
            <Card className="bg-card text-card-foreground border-border shadow-sm rounded-[50px] p-8 sm:p-10">
              <CardContent className="p-0 flex flex-col">
                <ProductLabel
                  shortTitle={product.short_title}
                  className="mb-2 text-muted-foreground"
                />

                <h1 className="text-2xl sm:text-3xl lg:text-[2rem] font-medium tracking-tight text-balance leading-tight mb-4">
                  {product.name}
                </h1>

                {product.announce && (
                  <p className="text-base text-foreground/90 leading-relaxed mb-3">{product.announce}</p>
                )}

                {product.short_description && (
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6 whitespace-pre-line">
                    {product.short_description}
                  </p>
                )}

                {product.register_number && (
                  <dl className="border-t border-border/80 pt-4 mb-8 text-sm flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <dt className="text-muted-foreground font-medium">Регистрационное удостоверение</dt>
                    <dd className="text-foreground sm:text-right">{product.register_number}</dd>
                  </dl>
                )}

                <SpotlightButton
                  onClick={() => setIsModalOpen(true)}
                  className="w-full sm:w-auto self-start px-8 py-3 text-sm font-medium rounded-full shadow-xs not-dark:text-foreground"
                >
                  Запросить КП
                </SpotlightButton>
              </CardContent>
            </Card>

            {orderUrl && <OrderCard url={orderUrl} title={product.order_title} />}
          </div>

          {sideBySide && (
            <TextBlock
              title="Описание"
              text={product.description}
              className="mt-4 lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:mt-2"
            />
          )}
        </div>

        {!sideBySide && <TextBlock title="Описание" text={product.description} />}
        {videoUrl && <VideoBlock title="Пример работы" src={videoUrl} productName={product.name} />}
        {!isAnalyzer && <TextBlock title="Принцип метода" text={product.principle} />}
        <DataTable title="Ключевые преимущества" rows={product.preferences} />
        <DataTable title="Характеристики" rows={product.characteristics} />
        <DataTable title="Решаемые задачи" rows={product.tasks} />
        {isAnalyzer && <DataTable title="Меню тестов" rows={product.ranges} />}
        {isAnalyzer && <DataTable title="Технические характеристики" rows={product.tech_characteristics} />}
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg bg-card text-card-foreground border-border">
          <DialogHeader className="text-left">
            <DialogTitle className="text-xl font-medium text-foreground">
              Запрос коммерческого предложения
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Заполните контактные данные организации для расчета стоимости и условий поставки.
            </DialogDescription>
          </DialogHeader>
          <RequestForm
            source="product"
            idPrefix="product-quote"
            product={product.name}
            withOrganization
            organizationRequired
            commentaryLabel="Требуемая комплектация и стартовый набор реагентов"
            commentaryPlaceholder="Укажите ожидаемый объем тестов и требуемые аналитические панели..."
            successText="Спасибо! Коммерческое предложение будет подготовлено и направлено вам."
            onClose={() => setIsModalOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
