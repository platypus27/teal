import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from '@kryv/teal'
import { Page, Section } from '../components/Page.jsx'
import { colorTokens, depthLevels, glassRules, shapeNotes, typeNotes, typeTokens, visualTokens } from '../data/foundations.js'
import { foundationsMarkdown } from '../lib/markdown.js'

const shapeStyles = [
  'rounded-[var(--teal-radius-control)]',
  'rounded-[var(--teal-radius-surface)]',
  'rounded-[var(--teal-radius-xl)]',
]

function useCopyToken() {
  const [copied, setCopied] = useState(null)
  async function copy(token) {
    try {
      await navigator.clipboard.writeText(token)
      setCopied(token)
      toast({ title: `Copied ${token}`, variant: 'success', duration: 2000 })
      window.setTimeout(() => setCopied(null), 2000)
    } catch {
      toast({ title: 'Could not copy token', variant: 'danger' })
    }
  }
  return { copied, copy }
}

export function FoundationsPage() {
  const { copied, copy } = useCopyToken()

  return (
    <Page
      title="Foundations"
      eyebrow="Design language"
      description="Semantic tokens keep visual decisions consistent across themes and products."
      markdown={foundationsMarkdown()}
    >
      <Section title="Color" description="Mist and forest in light mode, deeper green in dark mode. Slate blue denotes information. Select a swatch to copy its semantic token.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {colorTokens.map(({ name, token, bg, fg }) => (
            <button
              key={name}
              type="button"
              onClick={() => copy(token)}
              className={`${bg} ${fg} group flex h-32 flex-col justify-end rounded-2xl border border-teal-outline-variant/20 p-4 text-left transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background`}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-bold">{name}</span>
                {copied === token ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Copy aria-hidden="true" className="size-4 opacity-0 transition group-hover:opacity-70" />
                )}
              </span>
              <span className="mt-1 font-mono text-[11px]">{token}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Typography" description="Select a token to copy it.">
        <div className="space-y-5 rounded-2xl border border-teal-outline-variant/30 bg-teal-surface-container p-6">
          <p className="font-teal-headline text-4xl font-extrabold">Display heading</p>
          <p className="font-teal-headline text-2xl font-bold">Section heading</p>
          <p className="max-w-2xl text-base leading-relaxed text-teal-on-surface-variant">
            Body copy uses Manrope with relaxed line height. Headlines use Plus Jakarta Sans to create clear
            hierarchy without decorative weight.
          </p>
          <ul className="grid max-w-2xl list-disc gap-2 ps-5 text-sm text-teal-on-surface-variant">
            {typeNotes.map((note) => <li key={note}>{note}</li>)}
          </ul>
          <div className="flex flex-wrap gap-2 border-t border-teal-outline-variant/30 pt-5">
            {typeTokens.map(({ token, label, className }) => (
              <button
                key={token}
                type="button"
                onClick={() => copy(token)}
                className="inline-flex items-center gap-2 rounded-xl border border-teal-outline-variant/40 bg-teal-surface px-3 py-2 text-xs transition hover:border-teal-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
              >
                <span className={`${className} font-semibold text-teal-on-surface`}>{label}</span>
                <span className="font-mono text-teal-on-surface-variant">{token}</span>
                {copied === token ? (
                  <Check aria-hidden="true" className="size-3.5 text-teal-primary" />
                ) : (
                  <Copy aria-hidden="true" className="size-3.5 text-teal-on-surface-variant" />
                )}
              </button>
            ))}
          </div>
        </div>
      </Section>
      <Section title="Depth" description="Shadows say how far a layer is from the page. Select a level to copy its token.">
        <div className="grid gap-5 sm:grid-cols-2">
          {depthLevels.map(({ name, token, className, use }) => (
            <button
              key={name}
              type="button"
              onClick={() => copy(token)}
              className={`teal-focus-ring grid content-start gap-1 rounded-[var(--teal-radius-surface)] p-5 text-left ${className}`}
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-semibold text-teal-on-surface">{name}</span>
                <span className="font-mono text-xs text-teal-on-surface-variant">{token}</span>
              </span>
              <span className="text-sm text-teal-on-surface-variant">{use}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Glass" description="One translucent material, the teal-glass class, for layers that float.">
        <ul className="grid max-w-2xl list-disc gap-2 ps-5 text-sm leading-relaxed text-teal-on-surface-variant">
          {glassRules.map((rule) => <li key={rule}>{rule}</li>)}
        </ul>
      </Section>
      <Section title="Shape, spacing, and motion">
        <div className="grid gap-4 sm:grid-cols-3">
          {shapeNotes.map((note, index) => (
            <div key={note} className={`${shapeStyles[index]} bg-[var(--teal-surface-card)] p-5 text-sm leading-relaxed text-teal-on-surface-variant [box-shadow:var(--teal-depth-1)]`}>
              {note}
            </div>
          ))}
        </div>
      </Section>
      <Section title="Visual tokens" description="Override these supported CSS properties at :root to tune Teal without rewriting module styles.">
        <div className="grid gap-3 sm:grid-cols-2">
          {visualTokens.map(({ name, token }) => (
            <button
              key={token}
              type="button"
              onClick={() => copy(token)}
              className="teal-focus-ring flex items-center justify-between gap-3 rounded-xl border border-[color:var(--teal-border-subtle)] bg-teal-surface px-4 py-3 text-left shadow-sm hover:border-[color:var(--teal-border-strong)]"
            >
              <span className="text-sm font-semibold text-teal-on-surface">{name}</span>
              <span className="font-mono text-xs text-teal-on-surface-variant">{token}</span>
            </button>
          ))}
        </div>
      </Section>
    </Page>
  )
}
