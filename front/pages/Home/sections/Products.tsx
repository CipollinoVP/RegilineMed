import { ArrowRight, FlaskConical, Microscope } from "lucide-react"
import { Link } from "@/components/common/Link"
import { useStaggerReveal } from "@/hooks/useStaggerReveal"

const productTiles = [
  {
    id: "analyzers",
    title: "Анализаторы",
    linkTo: "/наша-продукция?category=analyzers",
    Icon: Microscope,
  },
  {
    id: "reagents",
    title: "Реагенты",
    linkTo: "/наша-продукция?category=reagents",
    Icon: FlaskConical,
  },
] as const

export default function Products() {
  const gridRef = useStaggerReveal<HTMLDivElement>()

  return (
    <section
      id="наша-продукция"
      data-nav="light"
      className="catalog-section pt-0"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center text-center">
          <h2 className="catalog-heading">
            Наша продукция
          </h2>
        </div>

        <div ref={gridRef} data-dim-group className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {productTiles.map(({ id, title, linkTo, Icon }, i) => (
            <Link
              key={id}
              to={linkTo}
              data-index={i}
              data-reveal
              data-dim-item
              className="product-card-beige catalog-card group relative flex min-h-56 flex-col items-center justify-center gap-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span
                aria-hidden="true"
                className="grid size-20 place-items-center rounded-full border border-current/20 bg-(--pc-pill-bg) ring-8 ring-current/5 transition-transform duration-300 group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none"
              >
                <Icon className="size-10" strokeWidth={1.5} />
              </span>
              <h3 className="catalog-card-title">{title}</h3>
              <span
                aria-hidden="true"
                className="absolute top-5 right-5 grid size-8 place-items-center rounded-full border border-current/25 bg-(--pc-pill-bg)"
              >
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
