import Container from '../common/Container'

function SiteFooter() {
  return (
    <footer className="border-t border-border bg-white py-6">
      <Container>
        <div className="flex flex-col gap-3 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-semibold tracking-[-0.03em] text-ink">SmartOR AI</p>
            <p className="text-xs">AI Powered Operating Room Surgery Scheduling using CSP</p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs sm:justify-end">
            <a href="#privacy" className="transition hover:text-ink">
              Privacy Policy
            </a>
            <a href="#terms" className="transition hover:text-ink">
              Terms of Service
            </a>
            <a href="#hipaa" className="transition hover:text-ink">
              HIPAA Compliance
            </a>
            <a href="#support" className="transition hover:text-ink">
              Contact Support
            </a>
          </div>
        </div>
      </Container>
    </footer>
  )
}

export default SiteFooter
