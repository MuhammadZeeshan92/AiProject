import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  LineChart,
  Microscope,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Algorithms', href: '#algorithms' },
  { label: 'Schedule', href: '/scheduler' },
]

export const heroStats = [
  { value: '15', label: 'SURGEONS' },
  { value: '8', label: 'OR ROOMS' },
  { value: '250+', label: 'SURGERIES' },
  { value: '99%', label: 'CONFLICT-FREE' },
  { value: '6', label: 'ALGORITHMS' },
  { value: '24/7', label: 'SUPPORT' },
]

export const features = [
  {
    title: 'Smart Scheduling',
    description: 'AI-driven prioritization for daily surgical stacks.',
    icon: CalendarCheck2,
    accent: 'bg-brand-50 text-brand-600',
  },
  {
    title: 'Conflict Detection',
    description: 'Real-time alerts for staff and room overlaps.',
    icon: ShieldCheck,
    accent: 'bg-emerald-50 text-emerald-600',
  },
  {
    title: 'OR Management',
    description: 'Dynamic allocation based on surgical specialty.',
    icon: ClipboardList,
    accent: 'bg-brand-50 text-brand-600',
  },
  {
    title: 'Surgeon Validation',
    description: 'Automated check of availability and fatigue levels.',
    icon: Users,
    accent: 'bg-teal-50 text-teal-600',
  },
  {
    title: 'Equipment Matching',
    description: 'Ensure necessary surgical tools are ready.',
    icon: Microscope,
    accent: 'bg-brand-50 text-brand-600',
  },
  {
    title: 'Emergency Priority',
    description: 'One-tap reshuffling for life-critical cases.',
    icon: Activity,
    accent: 'bg-rose-50 text-rose-600',
  },
  {
    title: 'Resource Optimization',
    description: 'Eliminate idle time between procedures.',
    icon: LineChart,
    accent: 'bg-brand-50 text-brand-600',
  },
  {
    title: 'Zero Conflicts',
    description: 'Mathematical proof of error-free scheduling.',
    icon: CheckCircle2,
    accent: 'bg-teal-50 text-teal-600',
  },
]

export const steps = [
  {
    title: 'Enter Info',
    description: 'Input surgeons, rooms, and case data.',
    icon: ClipboardList,
  },
  {
    title: 'AI Validates',
    description: 'Checking constraints and availability.',
    icon: ShieldCheck,
  },
  {
    title: 'Algorithm Generates',
    description: 'Solving the CSP for optimal results.',
    icon: BrainCircuit,
    active: true,
  },
  {
    title: 'Review',
    description: 'Manual adjustment and final oversight.',
    icon: Sparkles,
  },
  {
    title: 'Ready',
    description: 'Live schedule deployed to the ward.',
    icon: ArrowRight,
  },
]

export const algorithms = [
  {
    title: 'Backtracking Search',
    subtitle: 'Depth-First Exploration',
    description: 'Systematically searches for legal assignments by exploring possible surgery slots and retracting when a dead-end is reached.',
  },
  {
    title: 'Forward Checking',
    subtitle: 'Early Pruning',
    description: 'Maintains track of remaining valid options for future slots, proactively removing choices that conflict with current assignments.',
  },
  {
    title: 'Constraint Propagation',
    subtitle: 'Global Consistency',
    description: 'Uses interconnected local constraints to infer global schedule limitations, ensuring all medical staff are optimally utilized.',
  },
  {
    title: 'AC-3 Algorithm',
    subtitle: 'Arc Consistency',
    description: 'Reduces search space before the solver starts, pruning invalid surgeon-to-room pairings mathematically.',
  },
  {
    title: 'MRV / LCV',
    subtitle: 'Heuristic Choice',
    description: 'Picks the most constrained surgeries first to solve the hardest parts of the schedule immediately.',
  },
  {
    title: 'Degree Heuristic',
    subtitle: 'Tie-Breaking Logic',
    description: 'Handles complex multi-surgeon dependencies by prioritizing items with the most external constraints.',
  },
]

export const ctaLinks = {
  start: '/scheduler',
  contact: '#contact',
}
