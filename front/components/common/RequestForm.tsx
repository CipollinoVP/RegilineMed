import React, { useState } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Button, SpotlightButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendMail, errorMessage, type MailSource } from "@/lib/api";
import ConsentCheckbox, {
  ConsentLink,
  PRIVACY_POLICY_URL,
  TERMS_OF_USE_URL,
} from "@/components/common/ConsentCheckbox";

export interface RequestFormProps {
  /** Какая ручка бэкенда принимает заявку. */
  source: MailSource;
  /** Название товара — для запроса КП. */
  product?: string;
  /** Показывать поле «Организация». */
  withOrganization?: boolean;
  organizationRequired?: boolean;
  /** Показывать поле email. */
  withEmail?: boolean;
  emailRequired?: boolean;
  /** Показывать комментарий. */
  withCommentary?: boolean;
  commentaryLabel?: string;
  commentaryPlaceholder?: string;
  /** Текст, который уйдёт комментарием, если поля комментария нет. */
  defaultCommentary?: string;
  submitLabel?: string;
  submitClassName?: string;
  submitSpotlight?: boolean;
  successText?: string;
  /** Кнопка «Закрыть» после успешной отправки (для модальных окон). */
  onClose?: () => void;
  idPrefix?: string;
}

/** Номер без кода страны: только 10 цифр.
 *  Вставленный или подставленный браузером «+7…» / «8…» (11 цифр) обрезается до 10;
 *  набранный в поле номер (он всегда начинается с «(») не обрезается — лишние цифры просто не встают. */
function phoneDigits(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (!raw.trimStart().startsWith("(") && d.length > 10 && (d[0] === "7" || d[0] === "8")) d = d.slice(1);
  return d.slice(0, 10);
}

/** 10 цифр -> «(999) 123-45-67», по мере ввода. */
function formatPhone(d: string): string {
  if (!d) return "";
  // разделители — только перед следующими цифрами, чтобы Backspace их не «застревал»
  let out = "(" + d.slice(0, 3);
  if (d.length > 3) out += ") " + d.slice(3, 6);
  if (d.length > 6) out += "-" + d.slice(6, 8);
  if (d.length > 8) out += "-" + d.slice(8, 10);
  return out;
}

const EMPTY = { name: "", phone: "", email: "", organization: "", commentary: "", website: "" };

export default function RequestForm({
  source,
  product,
  withOrganization = false,
  organizationRequired = false,
  withEmail = true,
  emailRequired = false,
  withCommentary = true,
  commentaryLabel = "Комментарий",
  commentaryPlaceholder = "",
  defaultCommentary = "",
  submitLabel = "Отправить заявку",
  submitClassName = "",
  submitSpotlight = false,
  successText = "Спасибо! Заявка принята, специалист свяжется с вами в ближайшее время.",
  onClose,
  idPrefix = "req",
}: RequestFormProps) {
  const [values, setValues] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  // Согласия по персональным данным: два отдельных обязательных чекбокса
  const [agreePolicy, setAgreePolicy] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [consentTouched, setConsentTouched] = useState(false);

  // Телефон: «+7» стоит перед полем всегда, пользователь вводит только сам номер
  const onPhoneChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((prev) => ({ ...prev, phone: formatPhone(phoneDigits(e.target.value)) }));

  const set = (key: keyof typeof EMPTY) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setValues((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!values.name.trim()) return setError("Пожалуйста, укажите имя.");
    const phone = phoneDigits(values.phone);
    if (!phone) return setError("Пожалуйста, укажите телефон.");
    if (phone.length !== 10) return setError("Номер телефона — 10 цифр после +7.");
    if (emailRequired && !values.email.trim()) return setError("Пожалуйста, укажите email.");
    if (organizationRequired && !values.organization.trim())
      return setError("Пожалуйста, укажите организацию.");
    if (!agreePolicy || !agreeTerms) {
      setConsentTouched(true);
      return setError(
        "Пожалуйста, подтвердите ознакомление с политикой конфиденциальности и примите пользовательское соглашение."
      );
    }

    setSubmitting(true);
    try {
      await sendMail(source, {
        name: values.name.trim(),
        phone: `+7 ${formatPhone(phone)}`,
        email: values.email.trim() || undefined,
        organization: values.organization.trim() || undefined,
        commentary: (withCommentary ? values.commentary : defaultCommentary).trim(),
        product,
        website: values.website,
        agree_policy: agreePolicy,
        agree_terms: agreeTerms,
      });
      setDone(true);
      setValues(EMPTY);
      setAgreePolicy(false);
      setAgreeTerms(false);
      setConsentTouched(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div role="status" className="py-6 flex flex-col items-center text-center gap-3">
        <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
        <p className="text-sm text-foreground/90">{successText}</p>
        <div className="mt-2 flex gap-2">
          <Button variant="outline" size="sm" className="rounded-full px-4" onClick={() => setDone(false)}>
            Отправить ещё одну заявку
          </Button>
          {onClose && (
            <Button size="sm" className="rounded-full px-4" onClick={onClose}>
              Закрыть
            </Button>
          )}
        </div>
      </div>
    );
  }

  const id = (name: string) => `${idPrefix}-${name}`;
  const star = (
    <span className="text-destructive" aria-hidden="true">
      *
    </span>
  );

  const SubmitButton = submitSpotlight ? SpotlightButton : Button;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && (
        <div
          role="alert"
          className="p-3 text-sm rounded-md bg-destructive/10 text-destructive border border-destructive/20 flex items-start gap-2"
        >
          <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Ловушка для ботов: скрыта от людей и от экранных дикторов */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor={id("website")}>Сайт</label>
        <input
          id={id("website")}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={set("website")}
        />
      </div>

      {product && (
        <div className="space-y-1.5">
          <Label htmlFor={id("product")} className="text-xs text-muted-foreground">
            Интересующий товар
          </Label>
          <Input
            id={id("product")}
            readOnly
            disabled
            value={product}
            className="min-h-11 rounded-full px-5 bg-muted text-muted-foreground cursor-not-allowed text-sm"
          />
        </div>
      )}

      {withOrganization && (
        <div className="space-y-1.5">
          <Label htmlFor={id("organization")} className="text-sm font-medium">
            Организация {organizationRequired && star}
          </Label>
          <Input
            className="min-h-11 rounded-full px-5"
            id={id("organization")}
            maxLength={255}
            autoComplete="organization"
            value={values.organization}
            onChange={set("organization")}
            placeholder="Больница / Клиника / Лаборатория"
          />
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor={id("name")} className="text-sm font-medium">
          Ваше имя {star}
        </Label>
        <Input
          className="min-h-11 rounded-full px-5"
          id={id("name")}
          required
          maxLength={100}
          autoComplete="name"
          value={values.name}
          onChange={set("name")}
          placeholder="Иван Петров"
        />
      </div>

      <div className={withEmail ? "grid grid-cols-1 gap-4 sm:grid-cols-2" : ""}>
        <div className="space-y-1.5">
          <Label htmlFor={id("phone")} className="text-sm font-medium">
            Телефон {star}
          </Label>
          <div className="relative">
            {/* Код страны подставлен заранее: вводить его не нужно */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-5 flex items-center text-sm text-foreground"
            >
              +7
            </span>
            <Input
              className="min-h-11 rounded-full pl-12 pr-5"
              id={id("phone")}
              type="tel"
              inputMode="numeric"
              required
              autoComplete="tel-national"
              aria-describedby={id("phone-hint")}
              value={values.phone}
              onChange={onPhoneChange}
              placeholder="(___) ___-__-__"
            />
            <span id={id("phone-hint")} className="sr-only">
              Код страны +7 уже указан, введите 10 цифр номера
            </span>
          </div>
        </div>

        {withEmail && (
          <div className="space-y-1.5">
            <Label htmlFor={id("email")} className="text-sm font-medium">
              Электронная почта {emailRequired && star}
            </Label>
            <Input
              className="min-h-11 rounded-full px-5"
              id={id("email")}
              type="email"
              maxLength={254}
              autoComplete="email"
              value={values.email}
              onChange={set("email")}
              placeholder="lab@institution.ru"
            />
          </div>
        )}
      </div>

      {withCommentary && (
        <div className="space-y-1.5">
          <Label htmlFor={id("commentary")} className="text-sm font-medium">
            {commentaryLabel}
          </Label>
          <Textarea
            id={id("commentary")}
            rows={3}
            maxLength={3000}
            value={values.commentary}
            onChange={set("commentary")}
            placeholder={commentaryPlaceholder}
            className="min-h-24 resize-y rounded-[24px] px-5 py-3 text-sm"
          />
        </div>
      )}

      <fieldset className="space-y-3">
        <legend className="sr-only">Документы сайта</legend>
        <ConsentCheckbox
          id={id("agree-policy")}
          checked={agreePolicy}
          onChange={(v) => {
            setAgreePolicy(v);
            if (v && agreeTerms) setError(null);
          }}
          invalid={consentTouched && !agreePolicy}
        >
          Я ознакомлен(а) с{" "}
          <ConsentLink href={PRIVACY_POLICY_URL}>политикой конфиденциальности</ConsentLink>
          <span className="text-destructive" aria-hidden="true"> *</span>
        </ConsentCheckbox>
        <ConsentCheckbox
          id={id("agree-terms")}
          checked={agreeTerms}
          onChange={(v) => {
            setAgreeTerms(v);
            if (v && agreePolicy) setError(null);
          }}
          invalid={consentTouched && !agreeTerms}
        >
          Я принимаю условия{" "}
          <ConsentLink href={TERMS_OF_USE_URL}>пользовательского соглашения</ConsentLink>
          <span className="text-destructive" aria-hidden="true"> *</span>
        </ConsentCheckbox>
      </fieldset>

      <SubmitButton
        type="submit"
        disabled={submitting}
        className={`w-full sm:w-auto min-h-11 rounded-full px-8 ${submitClassName}`}
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin mr-2" aria-hidden="true" />
            Отправка...
          </>
        ) : (
          submitLabel
        )}
      </SubmitButton>
    </form>
  );
}
