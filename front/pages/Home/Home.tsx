import "./Home.module.css"
import Hero from "./sections/Hero"
import Products from "./sections/Products"
import Consultation from "./sections/Consultation"

export default function HomePage() {

  return (
    <div>
      <Hero />
      <Products />
      <Consultation />
    </div>
  )
}