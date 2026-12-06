import { useState } from "react";
import { Phone } from "lucide-react";
import { Link } from "@/components/common/Link";
import RequestForm from "@/components/common/RequestForm";
import { Button, SpotlightButton } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useStaggerReveal } from "@/hooks/useStaggerReveal";

export default function Consultation() {
  const [isOpen, setIsOpen] = useState(false);
  const cardRef = useStaggerReveal<HTMLDivElement>();

  return (
    <section id="нужна-помощь-с-выбором" data-nav="light" className="catalog-section pt-0">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col items-center text-center">
          <h2 className="catalog-heading">Нужна помощь с выбором?</h2>
          <p className="mt-3 max-w-2xl text-balance text-base text-muted-foreground md:text-lg">
            Обсудим комплектацию, уточним наличие реагентов и расскажем об условиях обслуживания.
          </p>
        </div>

        <div ref={cardRef} className="mx-auto mt-8 max-w-2xl">
          <article data-reveal className="product-card-beige catalog-card flex flex-col items-center gap-4 text-center">
            <h3 className="catalog-card-title">Консультация специалиста</h3>
            <p className="text-sm leading-relaxed text-(color:--pc-ink-soft)">
              Свяжитесь с нами по телефону или оставьте заявку
            </p>
            <a
              href="tel:+79777021755"
              aria-label="Телефон отдела продаж: +7 (977) 702-17-55"
              className="inline-flex items-center gap-2 rounded-sm font-medium text-(color:--pc-ink) transition-colors duration-200 hover:text-[#f4e3c9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:text-(color:--primary)"
            >
              <Phone className="size-4" aria-hidden="true" />
              +7 (977) 702-17-55
            </a>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <div className="mt-2 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                <Button asChild variant="darkOutline" size="sm" className="rounded-full">
                  <Link to="/контакты">Все контакты</Link>
                </Button>
                <DialogTrigger asChild>
                  <SpotlightButton variant="dark" size="sm" className="rounded-full">
                    Запросить консультацию
                  </SpotlightButton>
                </DialogTrigger>
              </div>
              <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-xl font-medium text-foreground">
                    Консультация специалиста
                  </DialogTitle>
                  <DialogDescription className="text-sm text-muted-foreground">
                    Расскажите, что нужно вашей лаборатории, и оставьте контактные данные для ответа.
                  </DialogDescription>
                </DialogHeader>
                {isOpen && (
                  <RequestForm
                    source="main"
                    idPrefix="consultation"
                    withOrganization
                    commentaryLabel="Ваш вопрос"
                    commentaryPlaceholder="Укажите интересующие позиции, задачи лаборатории или вопрос о сервисе"
                    submitLabel="Отправить запрос"
                    successText="Спасибо! Мы получили заявку и свяжемся с вами по указанным контактам."
                    onClose={() => setIsOpen(false)}
                  />
                )}
              </DialogContent>
            </Dialog>
          </article>
        </div>
      </div>
    </section>
  );
}
