// Pronunciación fácil primero; los símbolos fonéticos, al lado.
export default function Pronunciation({ say, ipa }) {
  if (!say && !ipa) return null
  return <p className="say">{say && <span>{say}</span>}{ipa && <small>{ipa}</small>}</p>
}
