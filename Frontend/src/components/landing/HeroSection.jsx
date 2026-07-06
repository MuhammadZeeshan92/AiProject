import { motion } from 'framer-motion'
import { ArrowRight, CirclePlay } from 'lucide-react'
import { Link } from 'react-router-dom'
import Container from '../common/Container'
import { heroStats } from '../../constants/landingContent'
import heroImage from '../../assets/hero.png'

function HeroSection() {
  return (
    <section className="border-b border-border bg-[linear-gradient(180deg,#f7f8ff_0%,#f3f6ff_100%)] pt-8 sm:pt-10">
      <Container>
        <div className="grid items-center gap-10 py-6 lg:grid-cols-[1.1fr_0.95fr] lg:py-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl"
          >
            <p className="mb-4 text-sm font-medium text-emerald-700">Surgical Optimization Platform</p>
            <h1 className="text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl lg:text-[56px] lg:leading-[1.05]">
              AI-Powered Operating Room
              <span className="block text-brand-600">Surgery Scheduling</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">
              Optimize complex surgical workflows using advanced Constraint Satisfaction Problem (CSP) algorithms. Minimize conflicts, maximize OR utilization, and improve surgeon satisfaction.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/scheduler"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-medium text-white shadow-[0_16px_30px_rgba(47,79,209,0.22)] transition hover:bg-brand-700"
                >
                  Start Scheduling
                </Link>
              </motion.div>
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="#how-it-works"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 py-3 text-sm font-medium text-muted transition hover:border-brand-200 hover:text-ink"
              >
                <CirclePlay className="h-4 w-4" />
                Learn More
              </motion.a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="relative"
          >
            <div className="rounded-[28px] border border-white/70 bg-white p-2 shadow-soft">
              <img
                src={heroImage}
                alt="SmartOR AI operating room dashboard"
                className="h-[260px] w-full rounded-[22px] object-cover sm:h-[300px]"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-brand-100" />
          </motion.div>
        </div>

        <div className="grid grid-cols-2 gap-3 pb-8 sm:grid-cols-3 lg:grid-cols-6">
          {heroStats.map((item) => (
            <div key={item.label} className="rounded-2xl border border-border bg-white px-3 py-5 text-center shadow-[0_6px_18px_rgba(15,23,42,0.03)]">
              <div className="text-sm font-semibold text-brand-600">{item.value}</div>
              <div className="mt-1 text-[11px] font-medium tracking-[0.16em] text-muted">{item.label}</div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

export default HeroSection
