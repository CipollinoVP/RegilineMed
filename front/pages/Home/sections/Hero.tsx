import { Link } from "@/components/common/Link";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <section
      id="первый-экран"
      data-nav="light"
      className="relative overflow-x-clip bg-background/60 text-foreground"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-8 items-center lg:min-h-[50vh]">
          {/* Narrative Column */}
          <div className="flex flex-col justify-center lg:col-span-9 z-10">
            {/* Eyebrow */}
            <p className="text-[clamp(0.75rem,0.72rem+0.1vw,0.85rem)] font-semibold uppercase tracking-[0.08em] text-muted-foreground mb-3">
              Поставки для in vitro диагностики
            </p>

            {/* Signature Sand Hairline Kit Item */}
            <div
              aria-hidden="true"
              className="h-[1px] w-12 bg-border mb-3.5"
            />

            {/* Display Heading with Two-Tone Device */}
            <h1 className="text-[clamp(2.75rem,2.2rem+2.4vw,4.25rem)] font-semibold tracking-[-0.025em] leading-[1.12] mb-6 text-balance">
              <span>Ridgeline Med</span>
            </h1>

            {/* Two-sentence Company Description */}
            <p className="max-w-prose text-[clamp(1.05rem,1rem+0.25vw,1.2rem)] font-normal text-muted-foreground leading-[1.55] mb-8">
              Ridgeline Med — это поставщик оборудования, реагентов, расходных материалов и услуг в сфере in vitro диагностики для российской системы здравоохранения. Наша компания, расположенная в Москве, использует многолетний профессиональный опыт для тщательного подбора высококачественной продукции со всего мира. Мы предлагаем клиентам полный спектр решений и послепродажного обслуживания по выгодным коммерческим ценам.
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <Button asChild size="lg" className="rounded-md font-medium px-6 py-3">
                <Link to="/наша-продукция">
                  Наша продукция
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-md font-medium border-primary/50 text-foreground hover:bg-muted/60 px-6 py-3"
              >
                <Link to="/контакты">
                  Связаться с нами
                </Link>
              </Button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}