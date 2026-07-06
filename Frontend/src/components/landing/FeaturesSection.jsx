import { features } from '../../constants/landingContent'
import Container from '../common/Container'
import SectionHeading from '../common/SectionHeading'
import SurfaceCard from '../common/SurfaceCard'

function FeaturesSection() {
  return (
    <section id="features" className="border-b border-border bg-surface py-16 sm:py-20">
      <Container>
        <SectionHeading
          center
          title="Advanced Management Features"
          description="Precision tools designed for the modern surgical department."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <SurfaceCard key={feature.title} className="min-h-[180px] p-5">
                <div className={`inline-flex rounded-xl p-2 ${feature.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-medium text-ink">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{feature.description}</p>
              </SurfaceCard>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

export default FeaturesSection
