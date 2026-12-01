import { useState } from "react";
import { Link } from "@/components/common/Link";
import { Logo } from "@/components/common/Logo";
import RequestForm from "@/components/common/RequestForm";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Phone, Mail, FileText } from "lucide-react";

function CallbackModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg bg-card text-card-foreground border-border/40 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium tracking-tight">
            Заказ обратного звонка
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Оставьте ваши контактные данные, и специалист свяжется с вами в рабочее время.
          </DialogDescription>
        </DialogHeader>
        {/* Те же поля, что в консультации; отдельная ручка — письмо с темой «заказ обратного звонка» */}
        <RequestForm
          source="callback"
          idPrefix="callback"
          withOrganization
          commentaryLabel="Комментарий"
          commentaryPlaceholder="Удобное время для звонка или ваш вопрос"
          submitLabel="Заказать звонок"
          successText="Спасибо! Мы перезвоним вам в рабочее время."
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

export default function Footer() {
  const [modalOpen, setModalOpen] = useState(false);
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="footer"
      data-nav="light"
      className="relative bg-secondary/85 text-secondary-foreground border-t border-border/40 overflow-x-clip"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 items-start">
          {/* Columns 1–3: Logo & Brand statement / Copyright */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-6">
            <div>
              <Link to="/" aria-label="Главная страница">
                <Logo className="h-12 w-auto" />
              </Link>
            </div>
            <p className="text-xs leading-relaxed text-secondary-foreground/75 max-w-xs">
              © {currentYear} Ridgeline Med.
            </p>
          </div>

          {/* Columns 4–6: Telephony & Callback Request */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-secondary-foreground/90 flex items-center gap-2">
              <Phone className="size-4 text-primary" aria-hidden="true" />
              Контакты лаборатории
            </h2>
            <ul className="space-y-2 text-sm text-secondary-foreground/90" role="list">
              <li>
                <a
                  href="tel:+79777021755"
                  className="font-medium hover:text-primary transition-colors duration-180 inline-block py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  +7 (977) 702-17-55
                </a> - отдел продаж
              </li>
              <li>
                <a
                  href="tel:+79777899107"
                  className="font-medium hover:text-primary transition-colors duration-180 inline-block py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  +7 (977) 789-91-07
                </a>
              </li>
              <li>
                <a
                  href="tel:+79777021725"
                  className="font-medium hover:text-primary transition-colors duration-180 inline-block py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  +7 (977) 702-17-25
                </a> - сервисный инженер
              </li>
            </ul>

            <div className="pt-2">
              <Button
                variant="default"
                size="default"
                onClick={() => setModalOpen(true)}
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors duration-180 font-medium"
              >
                Запросить звонок
              </Button>
            </div>
          </div>

          {/* Columns 7–9: Legal Documents */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-secondary-foreground/90 flex items-center gap-2">
              <FileText className="size-4 text-primary" aria-hidden="true" />
              Документы
            </h2>
            <ul className="space-y-2 text-sm" role="list">
              <li>
                <Link
                  to="#"
                  className="text-secondary-foreground/90 hover:text-primary transition-colors duration-180 inline-block py-0.5 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  Согласие об обработке персональных данных
                </Link>
              </li>
              <li>
                <Link
                  to="#"
                  className="text-secondary-foreground/90 hover:text-primary transition-colors duration-180 inline-block py-0.5 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  Обработка персональных данных
                </Link>
              </li>
            </ul>
          </div>

          {/* Columns 10–12: Email procurement */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-secondary-foreground/90 flex items-center gap-2">
              <Mail className="size-4 text-primary" aria-hidden="true" />
              Электронная почта
            </h2>
            <div className="text-sm">
              <a
                href="sales@ridgelinemed.ru"
                className="font-medium text-secondary-foreground/90 hover:text-primary transition-colors duration-180 inline-block py-0.5 break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
              >
                sales@ridgelinemed.ru
              </a>
              <p className="text-xs text-secondary-foreground/75 mt-2 leading-relaxed">
                Прием спецификаций, запросов КП и коммерческих предложений.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CallbackModal open={modalOpen} onOpenChange={setModalOpen} />
    </footer>
  );
}