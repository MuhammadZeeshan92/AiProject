import { algorithms } from '../../constants/landingContent'
import Container from '../common/Container'
import SectionHeading from '../common/SectionHeading'
import SurfaceCard from '../common/SurfaceCard'

function AlgorithmsSection() {
  return (
    <section id="algorithms" className="border-b border-border bg-white py-16 sm:py-20">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title="Our Scheduling Intelligence"
            description="We utilize a hybrid engine of various Constraint Satisfaction Problem (CSP) solvers to handle the complexity of modern healthcare."
          />
          <span className="inline-flex w-fit rounded-full bg-brand-50 px-4 py-2 text-xs font-semibold tracking-[0.12em] text-brand-700">
            Scalable Engine v2.4
          </span>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {algorithms.map((algorithm) => (
            <SurfaceCard key={algorithm.title} className="min-h-[190px] p-5">
              <h3 className="text-xl font-medium text-ink">{algorithm.title}</h3>
              <p className="mt-1 text-sm text-brand-600">{algorithm.subtitle}</p>
              <p className="mt-4 text-sm leading-6 text-muted">{algorithm.description}</p>
            </SurfaceCard>
          ))}
        </div>
      </Container>
    </section>
  )
}

export default AlgorithmsSection
