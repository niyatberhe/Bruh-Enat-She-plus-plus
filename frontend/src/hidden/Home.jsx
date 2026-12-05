import { useState } from 'react'
import storiesData from '../data/stories.json'
import Story from './Story'
import './Home.css'

export default function Home({ lang, onAsk }) {
  const [selectedStory, setSelectedStory] = useState(null)

  if (selectedStory) {
    return <Story story={selectedStory} lang={lang} onBack={() => setSelectedStory(null)} />
  }

  const t = {
    en: { title: 'What would you do?', sub: 'Read short stories, make choices, learn the red flags.', privacy: 'Nothing is saved · No history', ask: 'Ask' },
    am: { title: 'አንቺ ብትሆኚ ምን ታደርጊ ነበር?', sub: 'አጭር ታሪኮች አንብቢ፣ ምርጫሽን አድርጊ፣ የአደጋ ምልክቶችን ተማሪ።', privacy: 'ምንም አይቀመጥም · ምንም ታሪክ የለም', ask: 'ጠይቅ' }
  }[lang]

  return (
    <div className="home">
      <header className="home-header">
        <h1 className="home-title">{t.title}</h1>
        <p className="home-subtitle">{t.sub}</p>
      </header>

      <div className="stories-grid">
        {storiesData.stories.map((story) => {
          const content = story[lang] || story.en
          return (
            <button
              key={story.id}
              className="story-card"
              onClick={() => setSelectedStory(story)}
            >
              <div className="story-icon">{story.icon}</div>
              <div className="story-info">
                <h2 className="story-card-title">{content.title}</h2>
                <p className="story-card-preview">{content.preview}</p>
              </div>
              <div className="story-chevron" aria-hidden>›</div>
            </button>
          )
        })}
      </div>

      <footer className="home-footer">
        <p className="privacy-note">{t.privacy}</p>
        <button className="ask-button" onClick={onAsk}>{t.ask}</button>
      </footer>
    </div>
  )
}