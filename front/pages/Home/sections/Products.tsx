import { ArrowRight, FlaskConical, Microscope } from "lucide-react"
import { Link } from "@/components/common/Link"
import { useStaggerReveal } from "@/hooks/useStaggerReveal"

const productTiles = [
  {
    id: "analyzers",
    title: "Анализаторы",
    description: "Современные автоматические и полуавтоматические системы для гематологии, биохимии и иммунохимии.",
    buttonText: "Перейти к анализаторам",
    linkTo: "/наша-продукция?category=analyzers",
    Icon: Microscope,
  },
  {
    id: "reagents",
    title: "Реагенты",
    description: "Сертифицированные диагностические наборы, калибраторы, контроли и расходные материалы.",
    buttonText: "Перейти к реагентам",
    linkTo: "/наша-продукция?category=reagents",
    Icon: FlaskConical,
  },
] as const

export default function Products() {
  const gridRef = useStaggerReveal<HTMLDivElement>([], { step: 120 })

  return (
    <section
      id="наша-продукция"
      data-nav="light"
      className="bg-muted/65 text-foreground py-20 lg:py-24 border-y border-border/40 overflow-x-clip"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-12 sm:mb-16">
          <div aria-hidden="true" className="w-12 h-px bg-border mb-3" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">
            Каталог решений
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-[1.15]">
            Наша продукция
          </h2>
        </div>

        <div ref={gridRef} className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {productTiles.map(({ id, title, description, buttonText, linkTo, Icon }, i) => (
            <Link
              key={id}
              to={linkTo}
              data-index={i}
              data-reveal
              className="group flex flex-col justify-between gap-8 rounded-md border border-border/60 bg-card p-6 sm:p-8 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div>
                <Icon className="size-8 text-primary mb-5" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-2 text-foreground">
                  {title}
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
                  {description}
                </p>
              </div>
              <span className="inline-flex items-center justify-between w-full h-12 px-5 rounded-md border border-primary/50 text-primary font-medium transition-colors group-hover:bg-primary/10">
                <span>{buttonText}</span>
                <ArrowRight className="size-4 ml-2 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
