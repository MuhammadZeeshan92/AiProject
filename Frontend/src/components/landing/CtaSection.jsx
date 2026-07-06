import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ctaLinks } from '../../constants/landingContent'
import Container from '../common/Container'

function CtaSection() {
  return (
    <section className="bg-[#eaf0ff] py-16 sm:py-20">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-2 text-xs font-semibold tracking-[0.12em] text-brand-700">
            Boost Efficiency Today
          </span>
          <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-4xl">
            Ready to Generate Intelligent Surgery Schedules?
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={ctaLinks.start}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              Start Scheduling
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={ctaLinks.contact}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border bg-white px-6 py-3 text-sm font-medium text-muted transition hover:border-brand-200 hover:text-ink"
            >
              Contact Sales
            </a>
          </div>
          <p className="mt-4 text-sm text-muted">Join over 50 hospitals worldwide using SmartOR AI.</p>
        </div>
      </Container>
    </section>
  )
}

export default CtaSection
