import { Microscope, ShieldCheck, Wrench, Network } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import RequestForm from "@/components/common/RequestForm";
import { useStaggerReveal } from "@/hooks/useStaggerReveal";

const DIRECTIONS = [
  {
    Icon: Microscope,
    title: "Поставка диагностического оборудования и тест-систем",
    text: "В нашем портфеле — решения для экспресс и лабораторной диагностики: анализаторы и наборы реагентов для определения важнейших биомаркеров (Высокочувствительный тропонин I и тропонин T, D-димер, NT-proBNP, HbA1c, PCT и др.).",
  },
  {
    Icon: ShieldCheck,
    title: "Партнёрство с ведущими производителями",
    text: "Работаем с проверенными поставщиками, включая Nanjing Vazyme Medical Technology Co., Ltd., и гарантируем подлинность продукции, полный комплект регистрационных документов и соответствие требованиям регуляторов.",
  },
  {
    Icon: Wrench,
    title: "Комплексная поддержка на всех этапах",
    text: "Помогаем не просто приобрести оборудование, а внедрить его в реальные рабочие процессы — от подбора под задачи клиники до обучения персонала и постпродажного сопровождения.",
  },
  {
    Icon: Network,
    title: "Развитие дилерской сети",
    text: "Предлагаем прозрачные и выгодные условия сотрудничества, включая возможность эксклюзивного представительства на территории, маркетинговую поддержку и инструменты для планирования продаж.",
  },
];

export default function Company() {
  const listRef = useStaggerReveal<HTMLUListElement>([], { step: 110 });

  return (
    <section
      id="о-компании"
      data-nav="light"
      className="relative bg-background/60 text-foreground py-16 md:py-20 lg:py-24 overflow-x-clip"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-start">

          {/* Левая колонка: о компании и направления работы */}
          <div className="lg:col-span-7 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both">
            <div aria-hidden="true" className="w-12 h-px bg-border mb-3" />
            <p className="text-xs uppercase tracking-[0.08em] font-semibold text-primary mb-2">
              О компании
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.15] tracking-tight text-foreground">
              Ridgeline Med
            </h1>

            <p className="mt-6 max-w-prose text-base sm:text-lg text-foreground/90 leading-relaxed">
              <span className="font-semibold text-foreground">Ridgeline Med</span> — это поставщик
              оборудования, реагентов, расходных материалов и услуг в сфере in vitro диагностики
              для российской системы здравоохранения. Наша компания, расположенная в Москве,
              использует многолетний профессиональный опыт для тщательного подбора
              высококачественной продукции со всего мира. Мы предлагаем клиентам полный спектр
              решений и послепродажного обслуживания по выгодным коммерческим ценам.
            </p>

            <div className="mt-12 lg:mt-14">
              <div aria-hidden="true" className="w-12 h-px bg-border mb-3" />
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                Ключевые направления работы
              </h2>

              <ul ref={listRef} role="list" className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {DIRECTIONS.map(({ Icon, title, text }) => (
                  <li
                    key={title}
                    data-reveal
                    className="flex flex-col rounded-[50px] border border-border/80 bg-card px-7 py-8 sm:px-8 sm:py-9 shadow-md"
                  >
                    <span className="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-semibold leading-snug tracking-tight text-foreground">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                      {text}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Правая колонка: форма обращения, прилипает при прокрутке */}
          <div className="lg:col-span-5 lg:sticky lg:top-[calc(var(--header-height)+1rem)] animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150 fill-mode-both">
            <Card className="bg-card text-card-foreground border border-border/80 shadow-lg rounded-[50px] px-7 py-8 sm:px-10 sm:py-10">
              <CardContent className="p-0">
                <div className="mb-6">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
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
