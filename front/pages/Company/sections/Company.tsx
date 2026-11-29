import { Card, CardContent } from "@/components/ui/card";
import RequestForm from "@/components/common/RequestForm";

export default function Company() {
  return (
    <section
      id="о-компании"
      data-nav="light"
      className="relative bg-background text-foreground py-20 lg:py-24 border-b border-border/60 overflow-x-clip"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">

          {/* Columns 1–6: Narrative & Equipment Photo */}
          <div className="lg:col-span-6 flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both">
            {/* Signature Kit: Sand hairline */}
            <div
              aria-hidden="true"
              className="w-12 h-px bg-border mb-[-8px]"
            />

            <div>
              <p className="text-xs uppercase tracking-[0.08em] font-semibold text-primary mb-2">
                О компании
              </p>
              {/* Type device Kit: Two-tone headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.2] tracking-tight">
                <span>Ridgeline Med</span>
              </h1>
            </div>

            <div className="space-y-4 text-base sm:text-lg text-foreground/90 font-normal leading-relaxed">
              <p>
                ANALYTE специализируется на комплексном снабжении медицинских учреждений и независимых лабораторий сертифицированными аналитическими системами in vitro диагностики. Мы обеспечиваем бесперебойные поставки приборов, контрольных материалов и оригинальных реагентов от ведущих мировых производителей.
              </p>
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                Наша сервисная инженерная служба гарантирует ввод оборудования в эксплуатацию, регулярное техническое обслуживание и оперативную методическую поддержку специалистов лабораторной службы.
              </p>
            </div>

          </div>

          {/* Columns 7–12: Crisp White Card with Embedded Inquiry Form */}
          <div className="lg:col-span-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150 fill-mode-both">
            <Card className="bg-card text-card-foreground border border-border/80 shadow-md rounded-md p-6 sm:p-8">
              <CardContent className="p-0">
                <div className="mb-6">
                  <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-foreground">
                    Направить обращение
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground leading-normal">
                    Задайте вопрос о поставках оборудования, наличии реагентов или условиях сервисного контракта.
                  </p>
                </div>

                <RequestForm
                  source="contacts"
                  idPrefix="company"
                  withOrganization
                  commentaryLabel="Сообщение"
                  commentaryPlaceholder="Ваш вопрос о поставках, реагентах или сервисе"
                  submitLabel="Отправить обращение"
                  successText="Спасибо! Обращение отправлено, мы ответим в ближайшее время."
                />
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </section>
  );
}