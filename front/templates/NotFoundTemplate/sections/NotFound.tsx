import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Link } from "@/components/common/Link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function NotFound() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) navigate(`/search/${encodeURIComponent(q)}`);
  };

  return (
    <section
      id="not-found-template-section"
      data-nav="light"
      className="relative flex min-h-[70vh] items-center justify-center bg-background/60 px-4 py-20 text-foreground sm:px-6 lg:py-28"
    >
      <div className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
        {/* Signature Sand Hairline */}
        <div
          aria-hidden="true"
          className="mb-4 h-[1px] w-12 bg-border"
        />

        {/* Status Indicator */}
        <span className="mb-3 text-xs font-semibold tracking-widest text-primary uppercase">
          Ошибка 404
        </span>

        {/* Heading */}
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          <span>Страница не </span>
          <span className="text-muted-foreground">найдена</span>
        </h1>

        {/* Message */}
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
          Запрашиваемый ресурс был перемещен или больше не существует. Воспользуйтесь поиском по каталогу или вернитесь на главную страницу.
        </p>

        {/* Поиск по каталогу */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="mt-8 flex w-full max-w-md flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <label htmlFor="search-input" className="sr-only">
              Поиск по сайту
            </label>
            <Input
              id="search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск анализаторов, реагентов..."
              autoComplete="off"
              className="h-11 border-border bg-card pr-3 pl-4 text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-primary/20"
            />
          </div>
          <Button
            type="submit"
            className="h-11 rounded-full bg-primary px-5 text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Search className="size-4" aria-hidden="true" />
            <span>Найти</span>
          </Button>
        </form>

        {/* Home Navigation Link */}
        <div className="mt-8">
          <Button asChild variant="outline" className="rounded-full border-border bg-card px-6 py-2.5 text-foreground hover:bg-muted">
            <Link to="/">Вернуться на главную</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}