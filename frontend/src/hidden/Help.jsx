import helpData from '../data/stories.json'
import './Help.css'

export default function Help({ lang }) {
  const data = helpData.help[lang] || helpData.help.en

  // Helper to automatically make phone numbers clickable
  const renderHelpText = (text) => {
    if (!text) return null
    // Matches 7711, 991, 6388, 8044, and +251 numbers
    const regex = /(7711|991|6388|8044|\+251[\d\s-]+)/g
    const parts = text.split(regex)
    
    return parts.map((part, i) => {
      if (part.match(/^(7711|991|6388|8044|\+251)/)) {
        const cleanNum = part.replace(/\s+/g, '')
        return (
          <a key={i} href={`tel:${cleanNum}`} className="help-link-inline">
            {part}
          </a>
        )
      }
      return <span key={i}>{part}</span>
    })
  }

  return (
    <div className="help">
      <header className="help-header">
        <h1 className="help-title">{data.title}</h1>
        <p className="help-subtitle">{data.subtitle}</p>
      </header>

      <div className="emergency-grid">
        {data.emergency.map((item, i) => (
          <a key={i} href={`tel:${item.number}`} className="emergency-card">
            <div className="emergency-left">
              <div className="emergency-number">{item.number}</div>
              <div className="emergency-info">
                <div className="emergency-label">{item.label}</div>
                <div className="emergency-desc">{renderHelpText(item.desc)}</div>
              </div>
            </div>
            <div className="emergency-phone" aria-hidden>📞</div>
          </a>
        ))}
      </div>

      <div className="steps-list">
        {data.steps.map((step, i) => (
          <div key={i} className="step-card">
            <div className="step-header">
              <span className="step-icon">{step.icon}</span>
              <h3 className="step-title">{step.title}</h3>
            </div>
            <p className="step-text">{renderHelpText(step.text)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}