import { Fragment, useMemo, useState } from 'react'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import python from 'highlight.js/lib/languages/python'
import java from 'highlight.js/lib/languages/java'
import bash from 'highlight.js/lib/languages/bash'
import sql from 'highlight.js/lib/languages/sql'
import json from 'highlight.js/lib/languages/json'
import css from 'highlight.js/lib/languages/css'
import xml from 'highlight.js/lib/languages/xml'
import { HiClipboardCopy, HiCheck, HiExternalLink } from 'react-icons/hi'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('js', javascript)
hljs.registerLanguage('ts', typescript)
hljs.registerLanguage('python', python)
hljs.registerLanguage('py', python)
hljs.registerLanguage('java', java)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('sh', bash)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('json', json)
hljs.registerLanguage('css', css)
hljs.registerLanguage('html', xml)
hljs.registerLanguage('xml', xml)

const EMOJI_MAP: Record<string, string> = {
  ':smile:': '😊', ':laughing:': '😂', ':heart:': '❤️', ':thumbsup:': '👍',
  ':rocket:': '🚀', ':fire:': '🔥', ':star:': '⭐', ':eyes:': '👀',
  ':clap:': '👏', ':wave:': '👋', ':100:': '💯', ':check:': '✅',
  ':warning:': '⚠️', ':info:': 'ℹ️', ':question:': '❓', ':exclamation:': '❗',
  ':x:': '❌', ':white_check_mark:': '✅', ':soon:': '🔜', ':sparkles:': '✨',
  ':zap:': '⚡', ':bulb:': '💡', ':party:': '🎉', ':tada:': '🎉',
  ':pray:': '🙏', ':folded_hands:': '🙏', ':muscle:': '💪',
}

interface Props {
  content: string
  compact?: boolean
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      className="copy-btn"
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
      title="Copy code"
    >
      {copied ? <HiCheck size={14} /> : <HiClipboardCopy size={14} />}
    </button>
  )
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const highlighted = useMemo(() => {
    try {
      if (language && hljs.getLanguage(language)) {
        return hljs.highlight(code, { language }).value
      }
      return hljs.highlightAuto(code).value
    } catch {
      return code
    }
  }, [language, code])

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-block-lang">{language || 'code'}</span>
        <CopyButton text={code} />
      </div>
      <pre className="code-block-content"><code dangerouslySetInnerHTML={{ __html: highlighted }} /></pre>
    </div>
  )
}

function InlineCode({ code }: { code: string }) {
  return <code className="inline-code">{code}</code>
}

function LinkPreview({ url }: { url: string }) {
  const displayUrl = url.length > 40 ? url.slice(0, 40) + '...' : url
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="message-link">
      {displayUrl}
      <HiExternalLink size={12} className="inline ml-0.5" />
    </a>
  )
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function replaceEmojis(text: string): string {
  return text.replace(/:[\w+_]+:/g, match => EMOJI_MAP[match] || match)
}

function processMentionsAndLinks(escapedText: string, keyPrefix: string): (string | JSX.Element)[] {
  const parts: (string | JSX.Element)[] = []
  const regex = /(@[\w-]+)|(https?:\/\/[^\s<]+)/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(escapedText)) !== null) {
    if (match.index > lastIndex) {
      parts.push(escapedText.slice(lastIndex, match.index))
    }
    if (match[1]) {
      parts.push(
        <span key={`${keyPrefix}-m-${match.index}`} className="mention">@{match[1].slice(1)}</span>
      )
    } else if (match[2]) {
      parts.push(<LinkPreview key={`${keyPrefix}-l-${match.index}`} url={match[2]} />)
    }
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < escapedText.length) {
    parts.push(escapedText.slice(lastIndex))
  }

  return parts
}

function renderMarkdown(text: string): (string | JSX.Element)[] {
  text = replaceEmojis(text)

  const elements: (string | JSX.Element)[] = []
  const lines = text.split('\n')
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++
      elements.push(
        <CodeBlock key={`cb-${i}`} language={lang} code={codeLines.join('\n')} />
      )
      continue
    }

    if (line.trimStart().startsWith('> ')) {
      const quoteLines: string[] = []
      while (i < lines.length && (lines[i].trimStart().startsWith('> ') || lines[i].trim() === '')) {
        if (lines[i].trimStart().startsWith('> ')) {
          quoteLines.push(lines[i].trimStart().slice(2))
        }
        i++
      }
      elements.push(
        <blockquote key={`q-${i}`} className="border-l-2 pl-3 my-1 text-sm italic" style={{ borderColor: 'rgba(var(--color-primary-rgb), 0.5)', color: 'var(--text-secondary)' }}>
          {quoteLines.map((ql, qi) => <Fragment key={qi}>{ql}<br /></Fragment>)}
        </blockquote>
      )
      continue
    }

    const processed = processInlineMarkdown(line)
    elements.push(<Fragment key={`l-${i}`}>{processed}{i < lines.length - 1 && <br />}</Fragment>)
    i++
  }

  return elements
}

function processInlineMarkdown(text: string): (string | JSX.Element)[] {
  const escaped = escapeHtml(text)
  let key = 0

  const patterns: [RegExp, (match: RegExpExecArray) => JSX.Element][] = [
    [/`([^`]+)`/g, (m) => <InlineCode key={`ic-${key}`} code={m[1]} />],
    [/\[([^\]]+)\]\(([^)]+)\)/g, (m) => <a key={`a-${key}`} href={m[2]} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }} className="underline">{m[1]}</a>],
    [/~~([^~]+)~~/g, (m) => <del key={`d-${key++}`} className="line-through" style={{ color: 'var(--text-tertiary)' }}>{m[1]}</del>],
    [/\*\*([^*]+)\*\*/g, (m) => <strong key={`b-${key++}`} className="font-bold">{m[1]}</strong>],
    [/__([^_]+)__/g, (m) => <strong key={`b2-${key++}`} className="font-bold">{m[1]}</strong>],
    [/\*([^*]+)\*/g, (m) => <em key={`i-${key++}`} className="italic">{m[1]}</em>],
    [/_([^_]+)_/g, (m) => <em key={`i2-${key++}`} className="italic">{m[1]}</em>],
  ]

  const segments: { text: string; element?: JSX.Element }[] = [{ text: escaped }]

  for (const [regex, createElement] of patterns) {
    const newSegments: { text: string; element?: JSX.Element }[] = []
    for (const seg of segments) {
      if (seg.element) { newSegments.push(seg); continue }
      regex.lastIndex = 0
      let match: RegExpExecArray | null
      let lastIdx = 0
      let found = false
      while ((match = regex.exec(seg.text)) !== null) {
        found = true
        if (match.index > lastIdx) {
          newSegments.push({ text: seg.text.slice(lastIdx, match.index) })
        }
        newSegments.push({ text: '', element: createElement(match) })
        lastIdx = match.index + match[0].length
      }
      if (found && lastIdx < seg.text.length) {
        newSegments.push({ text: seg.text.slice(lastIdx) })
      }
      if (!found) {
        newSegments.push(seg)
      }
    }
    segments.length = 0
    segments.push(...newSegments)
  }

  const result: (string | JSX.Element)[] = []
  for (const seg of segments) {
    if (seg.element) {
      result.push(seg.element)
    } else if (seg.text) {
      const fragments = processMentionsAndLinks(seg.text, `x${key++}`)
      for (const f of fragments) {
        if (typeof f === 'string') {
          result.push(<Fragment key={`t-${key++}`}>{f}</Fragment>)
        } else {
          result.push(f)
        }
      }
    }
  }

  return result
}

export default function MessageContent({ content, compact }: Props) {
  if (!content) return null
  return (
    <div className={compact ? 'text-sm text-[var(--text-secondary)]' : 'message-content'}>
      {renderMarkdown(content)}
    </div>
  )
}
