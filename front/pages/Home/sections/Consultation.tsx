import { useState } from "react";
import { Phone, ChevronDown } from "lucide-react";
import { Link } from "@/components/common/Link";
import { Button } from "@/components/ui/button";
import RequestForm from "@/components/common/RequestForm";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export default function Consultation() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section
      id="нужна-помощь-с-выбором"
      data-nav="light"
      className="relative overflow-x-clip bg-background/60 py-16 sm:py-20 lg:py-24 text-foreground"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Text Column: Columns 1–5 */}
          <div
            className="flex flex-col justify-start lg:col-span-5 transition-all duration-700 ease-out motion-reduce:transition-none"
            style={{
              animation: "none",
            }}
          >
            {/* Signature Sand Hairline Kit Item */}
            <div
              aria-hidden="true"
              className="mb-3 h-[1px] w-12 bg-border"
            />

            <h2 className="text-3xl font-medium tracking-tight sm:text-4xl text-foreground">
              <span>Нужна помощь с</span>{" "}
              <span className="text-muted-foreground">выбором?</span>
            </h2>

            <p className="mt-4 max-w-prose text-base leading-relaxed text-muted-foreground">
              Можете позвонить по номеру отдела продаж или заполнить анкету. Во втором случае свяжутся с вами в ближайшее время.
            </p>

            <div className="mt-8 border-t border-border pt-6">
              <span className="block text-xs font-semibold tracking-wider uppercase text-muted-foreground">
                Телефон отдела продаж:
              </span>
              <div className="mt-2 flex items-center gap-3">
                <Phone className="size-5 text-primary stroke-[1.5]" aria-hidden="true" />
                <a
                  href="tel:+79777021755"
                  className="text-lg font-medium tracking-tight text-foreground underline-offset-4 hover:underline hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  +7 (977) 702-17-55
                </a>
              </div>
            </div>

            <div className="mt-8">
              <Button
                asChild
                variant="outline"
                className="rounded-md border-primary text-primary hover:bg-primary/10 hover:text-primary transition-colors h-11 px-6 font-medium"
              >
                <Link to="/контакты">
                  Страница контактов
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Card Form Container: Columns 6–12 */}
          <div className="lg:col-span-7 transition-all duration-700 delay-100 ease-out motion-reduce:transition-none">
            <div className="rounded-md border border-border/80 bg-card p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/60 pb-6">
                <div>
                  <h3 className="text-xl font-medium text-foreground tracking-tight">
                    Запрос консультации специалиста
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Заполните короткую форму для подбора конфигурации и спецификации
                  </p>
                </div>

                <Collapsible open={isOpen} onOpenChange={setIsOpen}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant={isOpen ? "outline" : "default"}
                      className="rounded-md transition-all font-medium h-11 px-6 w-full sm:w-auto"
                    >
                      <span>Запросить консультацию</span>
                      <ChevronDown
                        className={`size-4 transition-transform duration-[600ms] ease-[cubic-bezier(0.625,0.05,0,1)] ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </Button>
                  </CollapsibleTrigger>
                </Collapsible>
              </div>

              {/* Form Collapsible Section */}
              <Collapsible open={isOpen} onOpenChange={setIsOpen}>
                {/* Мягкое раскрытие; отступ внутри, чтобы высота сворачивалась до нуля */}
                <CollapsibleContent className="soft-collapsible">
                  <div className="pt-6">
                  <RequestForm
                    source="main"
                    idPrefix="consultation"
                    withOrganization
                    commentaryLabel="Комментарий или перечень интересующих позиций"
                    commentaryPlaceholder="Укажите модель анализатора, планируемый объем исследований или вопрос"
                    submitLabel="Отправить запрос"
                    successText="Благодарим за обращение. Наш специалист свяжется с вами в течение рабочего дня."
                  />
                  </div>
                </CollapsibleContent>
              </Collapsible>

              {/* Collapsed state prompt */}
              {!isOpen && (
                <div className="pt-6 text-sm text-muted-foreground flex items-center justify-between">
                  <span>Консультация специалсита</span>
                  <Button
                    type="button"
                    variant="link"
                    onClick={() => setIsOpen(true)}
                    className="h-auto p-0 text-primary hover:underline font-medium text-sm focus-visible:outline-none"
                  >
                    Развернуть анкету
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}