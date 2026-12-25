import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [company, setCompany] = useState('')
  const [location, setLocation] = useState('')
  const [salary, setSalary] = useState('')
  const [filter, setFilter] = useState('All')
  const [applied, setApplied] = useState([])
  const [sort, setSort] = useState('none')
  const [dark, setDark] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [user, setUser] = useState(null)
const [username, setUsername] = useState('')
const [password, setPassword] = useState('')
const [favorites, setFavorites] = useState([])
const [showFav, setShowFav] = useState(false)
const [showProfile, setShowProfile] = useState(false)
const [profile, setProfile] = useState(() => JSON.parse(localStorage.getItem('profile')) || {skills:'', location:'', phone:''})

  useEffect(() => {
    fetch('https://job-portal-backend-9vh4.onrender.com/jobs')
      .then((res) => res.json())
      .then((data) => setJobs(data))
  }, [])

  const clearForm = () => {
    setTitle('')
    setCompany('')
    setLocation('')
    setSalary('')
    setEditingId(null)
  }

  const addJob = (e) => {
    e.preventDefault()
    if (editingId) {
      fetch(`https://job-portal-backend-9vh4.onrender.com/jobs/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, company, location, salary })
      }).then(() => {
        setJobs(jobs.map((job) => job.id === editingId ? { ...job, title, company, location, salary } : job))
        clearForm()
      })
    } else {
      fetch('https://job-portal-backend-9vh4.onrender.com/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, company, location, salary })
      })
        .then((res) => res.json())
        .then((newJob) => {
          setJobs([...jobs, newJob])
          clearForm()
        })
    }
  }

  const startEdit = (job) => {
    setEditingId(job.id)
    setTitle(job.title)
    setCompany(job.company)
    setLocation(job.location)
    setSalary(job.salary)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteJob = (id) => {
    fetch(`https://job-portal-backend-9vh4.onrender.com/jobs/${id}`, { method: 'DELETE' })
      .then(() => setJobs(jobs.filter((job) => job.id !== id)))
  }

  const applyJob = (job) => {
    if (!applied.find((a) => a.id === job.id)) {
      setApplied([...applied, job])
    }
  }
  const toggleFavorite = (job) => {
  if (favorites.find((f) => f.id === job.id)) {
    setFavorites(favorites.filter((f) => f.id !== job.id))
  } else {
    setFavorites([...favorites, job])
  }
}

  const filteredJobs = jobs.filter((job) =>
    (!showFav || favorites.find((f) => f.id === job.id)) &&
    (filter === 'All' || job.location === filter) &&
    (job.title.toLowerCase().includes(search.toLowerCase()) ||
    job.company.toLowerCase().includes(search.toLowerCase()) ||
    job.location.toLowerCase().includes(search.toLowerCase()))
  )

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sort === 'high') return parseInt(b.salary) - parseInt(a.salary)
    if (sort === 'low') return parseInt(a.salary) - parseInt(b.salary)
    return 0
  })
  if (!user) {
  return (
    <div className="container login-page">
      <h1>Job Portal</h1>
      <p className="subtitle">Login to continue</p>
      <form className="login-form" onSubmit={(e) => { e.preventDefault(); setUser(username) }}>
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Login</button>
      </form>
      <p className="subtitle">Demo: any username & password</p>
    </div>
  )
}

  return (
    <div className={dark ? 'container dark' : 'container'}>
      <h1>Job Portal</h1>
      <p className="subtitle">Find your dream job</p>
      <button className="dark-btn" onClick={() => setDark(!dark)}>{dark ? '☀️ Light Mode' : '🌙 Dark Mode'}
      
      </button>
      <p className="subtitle">Welcome, {user}! 👋</p>
      <button className="dark-btn" onClick={() => setShowProfile(!showProfile)}>Profile</button>
<button className="dark-btn" onClick={() => setUser(null)}>Logout</button>

     {showProfile && (
<div className="form-box">
<h3>My Profile</h3>
<p>Name: {user}</p>
<input placeholder="Skills" value={profile.skills} onChange={(e) => setProfile({...profile, skills: e.target.value})} />
<input placeholder="Location" value={profile.location} onChange={(e) => setProfile({...profile, location: e.target.value})} />
<input placeholder="Phone" value={profile.phone} onChange={(e) => setProfile({...profile, phone: e.target.value})} />
<button onClick={() => {localStorage.setItem('profile', JSON.stringify(profile)); alert('Profile Saved!')}}>Save Profile</button>
</div>
)}
      <div className="stats-box">
        <div><h3>{jobs.length}</h3><p>Total Jobs</p></div>
        <div><h3>{new Set(jobs.map((j) => j.company)).size}</h3><p>Companies</p></div>
        <div><h3>{applied.length}</h3><p>Applied</p></div>
      </div>

      {applied.length > 0 && (
        <div className="applied-box">
          <h3>✅ Applied Jobs ({applied.length})</h3>
          {applied.map((job) => (
            <p key={job.id}>{job.title} - {job.company}</p>
          ))}
        </div>
      )}

      <form className="job-form" onSubmit={addJob}>
        <input placeholder="Job Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} required />
        <input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
        <input placeholder="Salary (e.g. 6 LPA)" value={salary} onChange={(e) => setSalary(e.target.value)} />
        <button type="submit">{editingId ? 'Update Job' : 'Add Job'}</button>
        {editingId && <button type="button" onClick={clearForm}>Cancel</button>}
      </form>

      <input className="search-box" type="text" placeholder="Search job, company, location..." value={search} onChange={(e) => setSearch(e.target.value)} />

      <div className="filter-box">
        {['All', 'Hyderabad', 'Bangalore', 'Chennai', 'Pune'].map((city) => (
          <button key={city} className={filter === city ? 'filter-btn active' : 'filter-btn'} onClick={() => setFilter(city)}>{city}</button>
        ))}
        <select className="sort-box" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="none">Sort: Default</option>
          <option value="high">Salary: High to Low</option>
          <option value="low">Salary: Low to High</option>
        </select>
        <button className={showFav ? 'filter-btn active' : 'filter-btn'} onClick={() => setShowFav(!showFav)}>
  ❤️ Favorites ({favorites.length})
</button>
      </div>

      {sortedJobs.map((job) => (
        <div className="job-card" key={job.id}>
          <h2>{job.title}</h2>
          <p>🏢 {job.company}</p>
          <p>📍 {job.location}</p>
          <p>💰 ₹{job.salary}</p>
          <button className="apply-btn" onClick={() => applyJob(job)}>
            {applied.find((a) => a.id === job.id) ? 'Applied ✓' : 'Apply Now'}
          </button>
          <button className="edit-btn" onClick={() => startEdit(job)}>Edit</button>
          <button className="fav-btn" onClick={() => toggleFavorite(job)}>
  {favorites.find((f) => f.id === job.id) ? '❤️' : '🤍'}
</button>
          <button className="delete-btn" onClick={() => deleteJob(job.id)}>Delete</button>
        </div>
      ))}

      {sortedJobs.length === 0 && <p>No jobs found</p>}
    </div>
  )
}

export default App