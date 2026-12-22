import { Marquee } from '@kryv/teal'

const statuses = ['All systems operational', 'Deploy v2.4 complete', 'Latency down 12%', '3 new regions live']

const tools = ['Figma', 'Storybook', 'Tailwind', 'Radix', 'Vitest', 'Vite']

export function MarqueeDemo({ exampleIndex = 0 }) {
  if (exampleIndex === 1) {
    return (
      <Marquee direction="right" duration={14} className="w-80 rounded-xl border border-teal-outline-variant py-2">
        {tools.map((tool) => (
          <span key={tool} className="rounded-full bg-teal-surface-container-high px-3 py-1 text-sm font-medium text-teal-on-surface">
            {tool}
          </span>
        ))}
      </Marquee>
    )
  }

  return (
    <Marquee className="w-96 rounded-xl border border-teal-outline-variant py-2">
      {statuses.map((status) => (
        <span key={status} className="flex items-center gap-2 text-sm text-teal-on-surface">
          <span className="inline-block size-2 rounded-full bg-teal-primary" aria-hidden="true" />
          {status}
        </span>
      ))}
    </Marquee>
  )
}
