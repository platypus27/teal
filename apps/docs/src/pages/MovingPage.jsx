import { CodeBlock } from '../components/CodeBlock.jsx'
import { Page, Section } from '../components/Page.jsx'
import { movingIntro, movingNotes, movingSteps } from '../data/moving-from-1x.js'
import { movingMarkdown } from '../lib/markdown.js'

export function MovingPage() {
  return (
    <Page
      eyebrow="Releases"
      title="Moving from 1.x"
      description={movingIntro}
      markdown={movingMarkdown()}
    >
      {movingSteps.map((step, index) => (
        <Section key={step.id} id={step.id} title={`${index + 1}. ${step.title}`} description={step.text}>
          <CodeBlock code={step.code} lang={step.lang} label={step.label} />
          {step.extra ? <CodeBlock code={step.extra.code} lang={step.extra.lang} label={step.extra.label} /> : null}
        </Section>
      ))}
      <Section title="Also changed">
        <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed text-teal-on-surface-variant">
          {movingNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </Section>
    </Page>
  )
}
