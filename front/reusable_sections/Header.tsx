import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "@/components/common/Link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/common/Logo";
import { ThemeToggle } from "@/components/common/ThemeToggle";

const NAV_ITEMS = [
  { id: "company", label: "Компания", href: "/компания" },
  { id: "products", label: "Наша продукция", href: "/наша-продукция" },
  { id: "contacts", label: "Контакты", href: "/контакты" },
];

function DesktopNavigation() {
  return (
    <nav
      aria-label="Основная навигация"
      className="hidden md:flex items-center gap-8"
    >
      <ul role="list" className="flex items-center gap-8 lg:gap-10">
        {NAV_ITEMS.map((item, i) => (
          <li key={item.id} data-index={i} className="relative py-2">
            <Link
              to={item.href}
              className="text-lg font-medium tracking-normal text-foreground transition-colors duration-200 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm py-1"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      <ThemeToggle />
    </nav>
  );
}

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Стеклянная шапка: становится полупрозрачной с размытием, как только страницу прокрутили
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Мобильное меню закрывается по Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);

  // при прокрутке капсула становится «стеклянной» и получает тень поглубже
  const glass = scrolled;

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement;
      const anchor = target.closest("a[href]") as HTMLAnchorElement | null;

      if (anchor) {
        const href = anchor.getAttribute("href");
        if (!href) return;

        if (href === "/#") {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }

        let hash = "";
        if (href.startsWith("#")) {
          hash = href;
        } else if (href.startsWith("/") && href.includes("#")) {
          const [path, hashPart] = href.split("#");
          if (hashPart === "") {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
          }
          if (path === "/" || path === window.location.pathname) {
            hash = "#" + hashPart;
          }
        }

        if (hash && hash !== "#") {
          const element = document.querySelector(hash);
          if (element) {
            e.preventDefault();
            const headerOffset = 80;
            const top =
              element.getBoundingClientRect().top +
              window.pageYOffset -
              headerOffset;
            window.scrollTo({ top, behavior: "smooth" });
          }
        }
      }
    };

    document.addEventListener("click", handleAnchorClick);
    return () => document.removeEventListener("click", handleAnchorClick);
  }, []);

  return (
    <section
      id="header"
      data-nav="light"
      data-scrolled={scrolled}
      className="pointer-events-none sticky top-0 z-50 w-full px-3 pt-3 text-foreground sm:px-4 md:pt-4"
    >
      {/* Плавающая шапка-капсула: отступает от краёв, содержимое проезжает под ней и вокруг */}
      <div
        className={`pointer-events-auto mx-auto flex h-20 max-w-[1240px] items-center justify-between rounded-full border px-5 transition-[background-color,box-shadow,border-color,backdrop-filter] duration-300 ease-in-out sm:px-8 md:h-24 ${
          glass
            ? "border-border/60 bg-background/95 shadow-[0_10px_32px_-12px_var(--chrome-shadow)] supports-[backdrop-filter]:bg-background/65 supports-[backdrop-filter]:backdrop-blur-md supports-[backdrop-filter]:backdrop-saturate-150"
            : "border-border/70 bg-background/90 shadow-[0_8px_24px_-14px_var(--chrome-shadow)] supports-[backdrop-filter]:bg-background/80 supports-[backdrop-filter]:backdrop-blur-sm"
        }`}
      >
        <Link
          to="/"
          className="flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Главная страница"
        >
          <Logo className="h-14 w-auto md:h-[72px]" />
        </Link>

        <DesktopNavigation />

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen((v) => !v)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            className="rounded-full text-foreground hover:bg-background/50 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={isOpen ? "Закрыть меню" : "Открыть меню навигации"}
          >
            {isOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </Button>
        </div>
      </div>

      {/* Мобильное меню: отдельное скруглённое окошко под капсулой, мягкое раскрытие; закрытое — недоступно с клавиатуры */}
      <div className="soft-reveal pointer-events-auto mx-auto mt-2 max-w-[1240px] md:hidden" data-open={isOpen} inert={!isOpen}>
        <nav
          id="mobile-menu"
          aria-label="Мобильная навигация"
          aria-hidden={!isOpen}
          className="rounded-[28px] border border-border/70 bg-background/95 shadow-[0_10px_32px_-12px_var(--chrome-shadow)] supports-[backdrop-filter]:bg-background/85 supports-[backdrop-filter]:backdrop-blur-md"
        >
          <ul role="list" className="flex flex-col gap-1 p-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <Link
                  to={item.href}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-full px-4 py-3 text-lg font-medium text-foreground transition-colors hover:bg-accent hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}