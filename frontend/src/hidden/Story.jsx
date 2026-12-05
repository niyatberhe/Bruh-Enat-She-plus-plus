import { useState } from 'react'
import './Story.css'

export default function Story({ story, lang, onBack }) {
  const [screenStack, setScreenStack] = useState([0])
  const [showEnding, setShowEnding] = useState(false)
  const [endingId, setEndingId] = useState(null)

  const content = story[lang] || story.en
  const currentScreenIndex = screenStack[screenStack.length - 1]
  const screen = content.screens[currentScreenIndex]

  const handleChoice = (next) => {
    if (next.startsWith('end')) {
      setEndingId(next)
      setShowEnding(true)
    } else {
      const nextIndex = content.screens.findIndex((s) => s.id === next)
      if (nextIndex !== -1) setScreenStack([...screenStack, nextIndex])
    }
  }

  const handleBack = () => {
    if (showEnding) setShowEnding(false)
    else if (screenStack.length > 1) setScreenStack(screenStack.slice(0, -1))
    else onBack()
  }

  const backLabel = lang === 'am' ? 'ተመለስ' : 'Back'
  const lawHeader = lang === 'am' ? '📖 ሕጉ እንዲህ ይላል' : '📖 The Law Says'

  // Helper to make phone numbers clickable (triggers mobile dialer)
  const renderHelpText = (text) => {
    if (!text) return null
    // Matches 7711, 991, 6388, 8044, and +251 numbers
    const regex = /(7711|991|6388|8044|\+251[\d\s-]+)/g
    const parts = text.split(regex)
    
    return parts.map((part, i) => {
      if (part.match(/^(7711|991|6388|8044|\+251)/)) {
        const cleanNum = part.replace(/\s+/g, '')
        return (
          <a key={i} href={`tel:${cleanNum}`} className="help-link">
            {part}
          </a>
        )
      }
      return <span key={i}>{part}</span>
    })
  }

  // --- ENDING SCREEN ---
  if (showEnding) {
    const ending = content.endings[endingId]
    
    return (
      <div className="story">
        <header className="story-header">
          <button className="back-button" onClick={handleBack}>← {backLabel}</button>
        </header>
        <div className="story-content ending">
          {/* 1. Psychology / empathy card */}
          {ending.psych && <p className="ending-psych">{ending.psych}</p>}
          
          {/* 2. Law header separator */}
          <h3 className="law-header">{lawHeader}</h3>
          
          {/* 3. Fact cards (flat, no edges) */}
          <div className="ending-facts">
            {ending.facts.map((fact, i) => (
              <div key={i} className="fact-card">
                <p className="fact-text">{fact.text}</p>
                <p className="fact-source">{fact.source}</p>
              </div>
            ))}
          </div>
          
          {/* 4. Help section with clickable numbers */}
          <div className="ending-help">
            <p className="ending-help-text">
              {renderHelpText(ending.help)}
            </p>
          </div>
        </div>
      </div>
    )
  }

  // --- STORY SCREEN ---
  return (
    <div className="story">
      <header className="story-header">
        <button className="back-button" onClick={handleBack}>← {backLabel}</button>
        <div className="progress-dots">
          {content.screens.map((_, i) => (
            <div key={i} className={`dot ${i === currentScreenIndex ? 'active' : ''}`} />
          ))}
        </div>
      </header>
      <div className="story-content">
        <p className="story-text">{screen.text}</p>
        <div className="choices">
          {screen.choices.map((choice, i) => (
            <button key={i} className="choice-button" onClick={() => handleChoice(choice.next)}>
              <span className="choice-text">{choice.text}</span>
              <span className="choice-arrow" aria-hidden>›</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}