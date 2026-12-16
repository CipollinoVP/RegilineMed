import { Phone, Mail, Clock, MapPin } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Link } from "@/components/common/Link";
import RequestForm from "@/components/common/RequestForm";

interface ContactRow {
  label: string;
  value: string;
  to: string;
  type: "phone" | "email" | "location";
}

const contactRows: ContactRow[] = [
   {
    label: "Главный офис",
    value: "Москва, ул. Вильгельма Пика, дом 11",
    to: "https://yandex.ru/maps/-/CXsBUE52",
    type: "location",
  },
  {
    label: "Отдел продаж",
    value: "+7 (977) 702-17-55",
    to: "tel:+79777021755",
    type: "phone",
  },
  {
    label: "Дополнительный номер",
    value: "+7 (977) 789-91-07",
    to: "tel:+79777899107",
    type: "phone",
  },
  {
    label: "Сервисный инженер",
    value: "+7 (977) 702-17-25",
    to: "tel:+79777021725",
    type: "phone",
  },
  {
    label: "Электронная почта",
    value: "sales@ridgelinemed.ru",
    to: "mailto:sales@ridgelinemed.ru",
    type: "email",
  },
  {
    label: "",
    value: "ridgelinemed@yandex.com",
    to: "mailto:ridgelinemed@yandex.com",
    type: "email",
  },
];

export default function Contacts() {
  return (
    <section
      id="контакты"
      data-nav="light"
      className="relative text-foreground py-12 sm:py-20 lg:py-24 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Context, Heading, Hours (Columns 1–5) */}
          <div className="lg:col-span-5 flex flex-col">

            <span className="text-xs uppercase tracking-[0.08em] font-semibold text-muted-foreground mb-3">
              Связь с нами
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-foreground leading-[1.15] mb-5">
              Контакты
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8 max-w-prose">
              Отдел продаж готов ответить на все
              вопросы по поводу оборудования, реагентов и условиям обслуживания.
            </p>

            <Separator className="mb-6 opacity-60" />

            <div className="flex items-start gap-3">
              <Clock
                className="size-5 text-primary shrink-0 mt-0.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="text-sm">
                <span className="block text-muted-foreground font-medium mb-1">
                  Режим работы:
                </span>
                <span className="block font-medium text-foreground">
                  Ежедневно: 09:00 – 18:00 (МСК)
                </span>
              </div>
            </div>
          </div>

          <div className="chrome-glass divide-y divide-border rounded-[28px] border px-5 py-2 supports-[backdrop-filter]:backdrop-blur-sm sm:px-8 lg:col-span-7">
            {contactRows.map((item, i) => (
              <div
                key={i}
                data-index={i}
                className="py-6 sm:py-7 group transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6"
              >
                <div className="sm:max-w-xs">
                  <span className="text-sm text-muted-foreground font-normal leading-snug block">
                    {item.label}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  {item.type === "phone" && (
                    <Phone
                      className="size-4 text-primary shrink-0"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  )}
                  {item.type === "email" &&  (
                    <Mail
                      className="size-4 text-primary shrink-0"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  )}
                  {item.type === "location" &&  (
                    <MapPin
                      className="size-4 text-primary shrink-0"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  )}
                  <Link
                    to={item.to}
                    className="text-base sm:text-lg font-medium text-foreground tracking-normal hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm transition-colors duration-200"
                  >
                    {item.value}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Карта */}
        <div className="mt-14 lg:mt-20">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground mb-5">
            Как к нам добраться
          </h2>
          <div className="chrome-glass max-w-5xl rounded-[28px] border p-2 supports-[backdrop-filter]:backdrop-blur-sm">
            <div className="relative aspect-[4/3] sm:aspect-[16/9] overflow-hidden rounded-[20px] bg-muted">
              <iframe
                src="https://api-maps.yandex.ru/frame/v1/-/CXsB7S1S?lang=ru_RU"
                title="Карта: как к нам добраться"
                className="absolute inset-0 h-full w-full"
                frameBorder={0}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        </div>

        {/* Форма обращения */}
        <div className="mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* На компьютере заголовок прилипает под шапкой, пока прокручивается форма */}
          <div className="lg:col-span-5 lg:sticky lg:top-[calc(var(--header-height)+1rem)]">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground mb-3">
              Написать нам
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed max-w-prose">
              Оставьте контакты и вопрос — специалист свяжется с вами
              в рабочее время.
            </p>
          </div>
          <div className="chrome-glass rounded-[50px] border px-7 py-8 supports-[backdrop-filter]:backdrop-blur-sm sm:px-10 sm:py-10 lg:col-span-7">
            <RequestForm
              source="contacts"
              idPrefix="contacts"
              withOrganization
              commentaryLabel="Сообщение"
              commentaryPlaceholder="Ваш вопрос о подборе оборудования, наличии реагентов или сервисе"
              submitLabel="Отправить"
              submitClassName="not-dark:text-foreground"
              submitSpotlight
            />
          </div>
        </div>
      </div>
    </section>
  );
}
