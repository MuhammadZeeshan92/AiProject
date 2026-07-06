import { steps } from '../../constants/landingContent'
import Container from '../common/Container'
import SectionHeading from '../common/SectionHeading'

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-b border-border bg-[#eef2ff] py-16 sm:py-20">
      <Container>
        <SectionHeading
          center
          title="Seamless Orchestration"
          description="From data input to surgical precision in five steps."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-5">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div key={step.title} className="text-center">
                <div
                  className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full border-4 ${
                    step.active ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-5 border-t border-border pt-4">
                  <h3 className={`text-lg font-medium ${step.active ? 'text-brand-700' : 'text-ink'}`}>{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{step.description}</p>
                </div>
                {index < steps.length - 1 ? <div className="hidden md:block" /> : null}
              </div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

export default HowItWorksSection
