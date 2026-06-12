import s from './WelcomeScreen.module.css'

const HOW_IT_WORKS = [
  { icon: '🗺️', text: 'Plans 4 targeted search queries' },
  { icon: '🌐', text: 'Searches the web via Tavily' },
  { icon: '✍️', text: 'Synthesises a structured article using Groq' },
  { icon: '🔬', text: 'Checks similarity against all sources' },
  { icon: '✨', text: 'Rewrites flagged sentences automatically' },
]

export default function WelcomeScreen() {
  return (
    <div className={s.screen}>
      <div className={s.orb}>
        <div className={s.orbCore} />
        <div className={s.orbIcon}>🔭</div>
      </div>

      <div className={s.title}>AI Research Agent</div>
      <p className={s.subtitle}>
        Enter a topic and start the agent. It will research, write,
        fact-check, and self-improve the output.
      </p>

      <div className={s.steps}>
        {HOW_IT_WORKS.map((item, i) => (
          <div key={i} className={s.step}>
            <span className={s.stepNum}>{i + 1}</span>
            <span>{item.icon} {item.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
