import SiteFooter from '../../components/layout/SiteFooter'
import SiteNavbar from '../../components/layout/SiteNavbar'
import CtaSection from '../../components/landing/CtaSection'
import FeaturesSection from '../../components/landing/FeaturesSection'
import HeroSection from '../../components/landing/HeroSection'
import HowItWorksSection from '../../components/landing/HowItWorksSection'
import AlgorithmsSection from '../../components/landing/AlgorithmsSection'
import StatisticsSection from '../../components/landing/StatisticsSection'

function LandingPage() {
  return (
    <div className="min-h-screen bg-surface text-ink">
      <SiteNavbar />
      <main>
        <HeroSection />
        <StatisticsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <AlgorithmsSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </div>
  )
}

export default LandingPage
