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
      className="relative px-3 pb-3 pt-10 text-secondary-foreground sm:px-4 sm:pb-4 lg:pt-16"
    >
      {/* Подвал — полупрозрачная карточка: сквозь неё виден общий фон сайта */}
      <div className="mx-auto max-w-[1240px] rounded-[36px] border border-[hsl(36_45%_72%/0.22)] bg-card/75 px-6 py-10 shadow-lg supports-[backdrop-filter]:backdrop-blur-md sm:rounded-[50px] sm:px-10 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_auto] gap-8 lg:gap-10 items-start">
          {/* Телефоны: колонка шире, чтобы номер и описание помещались в строку */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-secondary-foreground/90 flex items-center gap-2">
              <Phone className="size-4 text-primary" aria-hidden="true" />
              Контакты лаборатории
            </h2>
            <ul className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm text-secondary-foreground/90" role="list">
              <li className="col-span-2 grid grid-cols-subgrid items-baseline">
                <a
                  href="tel:+79777021755"
                  className="font-medium whitespace-nowrap hover:text-primary transition-colors duration-180 inline-block py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  +7 (977) 702-17-55
                </a>
                <span className="py-0.5 text-secondary-foreground/75">— отдел продаж</span>
              </li>
              <li className="col-span-2 grid grid-cols-subgrid items-baseline">
                <a
                  href="tel:+79777899107"
                  className="font-medium whitespace-nowrap hover:text-primary transition-colors duration-180 inline-block py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  +7 (977) 789-91-07
                </a>
                <span className="py-0.5 text-secondary-foreground/75">— дополнительный номер</span>
              </li>
              <li className="col-span-2 grid grid-cols-subgrid items-baseline">
                <a
                  href="tel:+79777021725"
                  className="font-medium whitespace-nowrap hover:text-primary transition-colors duration-180 inline-block py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  +7 (977) 702-17-25
                </a>
                <span className="py-0.5 text-secondary-foreground/75">— сервисный инженер</span>
              </li>
            </ul>

            <div className="pt-2">
              <Button
                variant="default"
                size="default"
                onClick={() => setModalOpen(true)}
                className="rounded-full px-6 bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors duration-180 font-medium"
              >
                Запросить звонок
              </Button>
            </div>
          </div>

          {/* Документы */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-secondary-foreground/90 flex items-center gap-2">
              <FileText className="size-4 text-primary" aria-hidden="true" />
              Документы
            </h2>
            <ul className="space-y-2 text-sm" role="list">
              <li>
                <Link
                  to="/privacy-policy"
                  className="text-secondary-foreground/90 hover:text-primary transition-colors duration-180 inline-block py-0.5 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  Политика конфиденциальности
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-secondary-foreground/90 hover:text-primary transition-colors duration-180 inline-block py-0.5 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                >
                  Пользовательское соглашение
                </Link>
              </li>
            </ul>
          </div>

          {/* Электронная почта */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-secondary-foreground/90 flex items-center gap-2">
              <Mail className="size-4 text-primary" aria-hidden="true" />
              Электронная почта
            </h2>
            <div className="text-sm">
              <a
                href="mailto:sales@ridgelinemed.ru"
                className="font-medium text-secondary-foreground/90 hover:text-primary transition-colors duration-180 inline-block py-0.5 break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
              >
                sales@ridgelinemed.ru
              </a>
              <p className="text-xs text-secondary-foreground/75 mt-2 leading-relaxed">
                Прием спецификаций, запросов КП и коммерческих предложений.
              </p>
            </div>
          </div>

          {/* Логотип справа, сразу над годом с названием; блок прижат к правому нижнему углу карточки */}
          <div className="flex flex-col items-start justify-end gap-3 md:col-span-2 md:items-end md:self-stretch lg:col-span-1">
            <Link
              to="/"
              aria-label="Главная страница"
              className="inline-block rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Logo className="h-24 w-auto" />
            </Link>
            <p className="text-xs leading-relaxed text-secondary-foreground/75 md:text-right">
              © {currentYear} Ridgeline Med.
            </p>
          </div>
        </div>
      </div>

      <CallbackModal open={modalOpen} onOpenChange={setModalOpen} />
    </footer>
  );
}