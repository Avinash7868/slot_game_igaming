import { Link } from 'react-router'

export default function NotFoundPage () {
  return (
    <div className='page'>
      <section className='plate empty'>
        <h1>Off course</h1>
        <p className='muted'>There is no page at this address.</p>
        <Link to='/' className='btn btn-primary'>Back to the reels</Link>
      </section>
    </div>
  )
}
