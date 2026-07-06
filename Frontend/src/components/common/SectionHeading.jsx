function SectionHeading({ eyebrow, title, description, center = false, className = '' }) {
  return (
    <div className={className}>
      {eyebrow ? (
        <p
          className={`mb-3 text-sm font-medium tracking-[0.18em] text-brand-700 ${center ? 'text-center' : ''}`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2 className={`text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl ${center ? 'text-center' : ''}`}>
        {title}
      </h2>
      {description ? (
        <p className={`mt-3 text-sm leading-6 text-muted sm:text-base ${center ? 'text-center' : ''}`}>
          {description}
        </p>
      ) : null}
    </div>
  )
}

export default SectionHeading
