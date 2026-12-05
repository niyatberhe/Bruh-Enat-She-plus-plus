import { useState } from 'react'
import Home from './Home'
import Chat from './Chat'
import Help from './Help'
import QuickExitButton from '../safety/QuickExitButton'
import './HiddenApp.css'

export default function HiddenApp() {
  const [view, setView] = useState('home')
  const [lang, setLang] = useState('en')

  const navItems = [
    { id: 'home', icon: '📖', en: 'Learn', am: 'ተማር' },
    { id: 'chat', icon: '💬', en: 'Ask', am: 'ጠይቅ' },
    { id: 'help', icon: '🛡️', en: 'Help', am: 'እርዳታ' }
  ]

  return (
    <div className="hidden-app">
      {/* Top bar */}
      <header className="top-bar">
        <div className="top-bar-left">
          <h1 className="app-title">መብት</h1>
          <p className="app-subtitle">
            {lang === 'am' ? 'ምልከታን አውቅ · መብትሽን አውቅ · እርዳታ አግኝ' : 'Know your rights · Get help'}
          </p>
        </div>
        <div className="top-bar-right">
          {/* Language pill */}
          <div className="lang-pill">
            <span className="lang-globe" aria-hidden>🌐</span>
            <button
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
            >EN</button>
            <button
              className={`lang-btn ${lang === 'am' ? 'active' : ''}`}
              onClick={() => setLang('am')}
              aria-pressed={lang === 'am'}
            >አማ</button>
          </div>
          {/* Quick exit — separated, >= 44px */}
          <button
            className="quick-exit-top"
            onClick={() => { window.location.replace('https://www.google.com/search?q=ethiopian+calendar'); }}
            aria-label="Quick exit"
          >✕</button>
        </div>
      </header>

      {/* Main content — extra bottom padding so chat input isn't covered by nav */}
      <main className="main-content">
        {view === 'home' && <Home lang={lang} onAsk={() => setView('chat')} />}
        {view === 'chat' && <Chat go={setView} />}
        {view === 'help' && <Help lang={lang} />}
      </main>

      {/* Bottom nav */}
      <nav className="bottom-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${view === item.id ? 'active' : ''}`}
            onClick={() => setView(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item[lang]}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}