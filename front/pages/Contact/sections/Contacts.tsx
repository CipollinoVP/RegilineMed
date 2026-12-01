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
    label: "",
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
    label: "Электронная почта",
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
      className="relative bg-background/60 text-foreground py-12 sm:py-20 lg:py-24 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Context, Heading, Hours (Columns 1–5) */}
          <div className="lg:col-span-5 flex flex-col">
            {/* Signature kit: sand-hairline */}
            <div
              aria-hidden="true"
              className="w-12 h-[1px] bg-border mb-3"
            />

            <span className="text-xs uppercase tracking-[0.08em] font-semibold text-muted-foreground mb-3">
              Связь с нами
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-[1.15] mb-5">
              Контакты
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8 max-w-prose">
              Отдел продаж готов ответить на
              вопросы по подбору оборудования, наличию реагентов и условиям
              сервисных договоров.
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
                  Ежедневно: 09:00 – 21:00 (МСК)
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Ledger (Columns 6–12) */}
          <div className="lg:col-span-7 divide-y divide-border border-y border-border">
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

        <div className="mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
                <div aria-hidden="true" className="w-12 h-[1px] bg-border mb-3" />
                    <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mb-3">Как к нам добраться</h2>
                    <iframe src="https://api-maps.yandex.ru/frame/v1/-/CXsB7S1S?**lang=en_RU**" width="560" height="400" frameborder="0"></iframe>
            </div>
        </div>

        {/* Форма обращения */}
        <div className="mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <div aria-hidden="true" className="w-12 h-[1px] bg-border mb-3" />
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mb-3">
              Написать нам
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed max-w-prose">
              Оставьте контакты и вопрос — специалист свяжется с вами
              в рабочее время.
            </p>
          </div>
          <div className="lg:col-span-7 rounded-md border border-border/80 bg-card p-6 sm:p-8 shadow-xs">
            <RequestForm
              source="contacts"
              idPrefix="contacts"
              withOrganization
              commentaryLabel="Сообщение"
              commentaryPlaceholder="Ваш вопрос о подборе оборудования, наличии реагентов или сервисе"
              submitLabel="Отправить"
            />
          </div>
        </div>
      </div>
    </section>
  );
}