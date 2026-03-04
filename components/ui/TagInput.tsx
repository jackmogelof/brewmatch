'use client'

import { useState, KeyboardEvent } from 'react'

interface TagInputProps {
  tags: string[]
  onChange: (tags: string[]) => void
  placeholder?: string
  suggestions?: string[]
  maxTags?: number
}

export default function TagInput({
  tags,
  onChange,
  placeholder = 'Type and press Enter to add...',
  suggestions = [],
  maxTags = 20,
}: TagInputProps) {
  const [input, setInput] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)

  const filteredSuggestions = suggestions.filter(
    s => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)
  )

  const addTag = (tag: string) => {
    const trimmed = tag.trim()
    if (trimmed && !tags.includes(trimmed) && tags.length < maxTags) {
      onChange([...tags, trimmed])
    }
    setInput('')
    setShowSuggestions(false)
  }

  const removeTag = (index: number) => {
    onChange(tags.filter((_, i) => i !== index))
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (input.trim()) addTag(input)
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags.length - 1)
    }
  }

  return (
    <div className="relative">
      <div className="min-h-[48px] px-3 py-2 rounded-lg border border-gray-200 bg-white focus-within:ring-2 focus-within:ring-gold focus-within:border-transparent transition-all">
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-3 py-1 bg-gold/10 text-gold-dark border border-gold/30 rounded-full text-sm font-medium"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(i)}
                className="ml-1 text-gold/60 hover:text-gold-dark transition-colors leading-none"
              >
                ×
              </button>
            </span>
          ))}
          <input
            type="text"
            value={input}
            onChange={e => {
              setInput(e.target.value)
              setShowSuggestions(true)
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            placeholder={tags.length === 0 ? placeholder : ''}
            className="flex-1 min-w-[120px] outline-none text-sm text-navy placeholder-gray-400 py-1"
          />
        </div>
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && filteredSuggestions.length > 0 && input.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-card-hover z-20 overflow-hidden">
          {filteredSuggestions.slice(0, 6).map(suggestion => (
            <button
              key={suggestion}
              type="button"
              onMouseDown={() => addTag(suggestion)}
              className="w-full text-left px-4 py-2.5 text-sm text-navy hover:bg-gold/5 transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Quick-select suggestions (shown when no input) */}
      {suggestions.length > 0 && !input && (
        <div className="mt-2 flex flex-wrap gap-2">
          {suggestions
            .filter(s => !tags.includes(s))
            .slice(0, 8)
            .map(s => (
              <button
                key={s}
                type="button"
                onClick={() => addTag(s)}
                className="px-3 py-1 text-xs border border-dashed border-gray-300 rounded-full text-gray-500 hover:border-gold hover:text-gold-dark transition-colors"
              >
                + {s}
              </button>
            ))}
        </div>
      )}
    </div>
  )
}
