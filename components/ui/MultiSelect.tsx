'use client'

interface MultiSelectProps {
  options: string[]
  selected: string[]
  onChange: (selected: string[]) => void
  label?: string
}

export default function MultiSelect({ options, selected, onChange }: MultiSelectProps) {
  const toggle = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter(s => s !== option))
    } else {
      onChange([...selected, option])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map(option => (
        <button
          key={option}
          type="button"
          onClick={() => toggle(option)}
          className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all duration-200 ${
            selected.includes(option)
              ? 'bg-gold border-gold text-navy'
              : 'bg-white border-gray-200 text-gray-600 hover:border-gold/50 hover:text-navy'
          }`}
        >
          {selected.includes(option) && <span className="mr-1">✓</span>}
          {option}
        </button>
      ))}
    </div>
  )
}
