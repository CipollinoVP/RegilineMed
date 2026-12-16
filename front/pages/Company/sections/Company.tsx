import { GraduationCap, Microscope, SlidersHorizontal, Wrench } from "lucide-react";
import RequestForm from "@/components/common/RequestForm";
import { useStaggerReveal } from "@/hooks/useStaggerReveal";

const DIRECTIONS = [
  {
    Icon: SlidersHorizontal,
    title: "Индивидуальный подход",
    text: "Учитываем перечень исследований, нагрузку и рабочие процессы при подборе оборудования и реагентов.",
  },
  {
    Icon: Microscope,
    title: "Проверенные производители",
    text: "Работаем с производителями, которым доверяем. До поставки помогаем сравнить характеристики продукции, отметим сильные и слабые стороны.",
  },
  {
    Icon: GraduationCap,
    title: "Внедрение и обучение",
    text: "Помогаем встроить оборудование в привычный рабочий процесс и проводим полное обучение специалистов работе с ним.",
  },
  {
    Icon: Wrench,
    title: "Сервисное обслуживание",
    text: "Мы предоставляем полное сервисное сопровождение нашей продукции, и консультируем по любым вопросам и проблемам.",
  },
];

export default function Company() {
  const listRef = useStaggerReveal<HTMLUListElement>([], { step: 110 });

  return (
    <section
      id="о-компании"
      data-nav="light"
      className="relative text-foreground py-16 md:py-20 lg:py-24 overflow-x-clip"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-start">

          {/* Левая колонка: о компании и направления работы */}
          <div className="lg:col-span-7 flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-backwards">
            <p className="text-xs uppercase tracking-[0.08em] font-semibold text-primary mb-2">
              О компании
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.15] tracking-tight text-foreground">
              Ridgeline Med
            </h1>

            <p className="mt-6 max-w-prose text-base sm:text-lg text-foreground/90 leading-relaxed">
              Оснащение лаборатории начинается с понимания того, как она работает.
              В Ridgeline Med мы подбираем оборудование и реагенты для диагностики in vitro
              с учётом задач специалистов. Помогаем выбрать комплектацию, подготовить
              оборудование к работе и обучить команду. После запуска остаёмся на связи
              и берём на себя техническую поддержку и сервисное обслуживание.
            </p>

            <div className="mt-12 lg:mt-14">
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
                Как мы работаем
              </h2>

              <ul ref={listRef} role="list" className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {DIRECTIONS.map(({ Icon, title, text }) => (
                  <li
                    key={title}
                    data-reveal
                    className="chrome-glass flex flex-col rounded-[50px] border px-7 py-8 supports-[backdrop-filter]:backdrop-blur-sm sm:px-8 sm:py-9"
                  >
                    <span className="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-medium leading-snug tracking-tight text-foreground">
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
          <div className="lg:col-span-5 lg:sticky lg:top-[calc(var(--header-height)+1rem)] animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150 fill-mode-backwards">
            <div className="chrome-glass rounded-[50px] border px-7 py-8 supports-[backdrop-filter]:backdrop-blur-sm sm:px-10 sm:py-10">
              <div className="mb-6">
                <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-foreground">
                  Обсудим вашу задачу
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground leading-normal">
                  Напишите нам, если подбираете оборудование, уточняете наличие реагентов
                  или хотите обсудить обслуживание. Мы также открыты к дилерскому сотрудничеству.
                </p>
              </div>

              <RequestForm
                source="contacts"
                idPrefix="company"
                withOrganization
                commentaryLabel="Ваш вопрос"
                commentaryPlaceholder="Опишите задачу или задайте вопрос о сотрудничестве"
                submitLabel="Отправить запрос"
                submitClassName="not-dark:text-foreground"
                submitSpotlight
                successText="Спасибо! Мы получили ваш запрос и свяжемся с вами по указанным контактам."
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
