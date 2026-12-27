export default function VideoList({ videos, base }) {
  return (
    <ul className="list">
      {videos.map((v) => (
        <li key={v.id}>
          <a className="video" href={`#/${base}/${v.id}`}>
            <img src={v.thumb ?? `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" />
            <span><strong>{v.title}</strong><small>{v.channel}</small></span>
          </a>
        </li>
      ))}
    </ul>
  )
}
