import { Link } from "@/components/common/Link";
import { Button, SpotlightButton } from "@/components/ui/button";

export default function Hero() {
  return (
    <section id="первый-экран" data-nav="light" className="catalog-section">
      <div className="mx-auto flex max-w-[1240px] flex-col items-center px-4 text-center sm:px-6">
        <p className="catalog-eyebrow">Оборудование и сервис для лабораторий</p>
        <h1 className="catalog-heading mt-2">Ridgeline Med</h1>
        <p className="mt-3 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground md:text-lg">
          Надёжная работа лаборатории начинается с оборудования и реагентов, подобранных под её задачи. Для диагностики in vitro мы предлагаем решения от проверенных производителей и помогаем встроить их в работу лаборатории. Наши специалисты обучают команду и сопровождают оборудование после запуска, обеспечивая техническую поддержку и сервисное обслуживание.
        </p>
        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <SpotlightButton asChild size="lg" className="rounded-full">
            <Link to="/наша-продукция">Наша продукция</Link>
          </SpotlightButton>
          <Button asChild variant="outline" size="lg" className="rounded-full dark:bg-accent/85 dark:hover:bg-accent">
            <Link to="/контакты">Связаться с нами</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
