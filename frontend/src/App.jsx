
import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'

const API = (import.meta.env.VITE_API_BASE_URL) || '/api'

function Navbar({ user, onLogout }){
  return (
    <nav className="p-4 flex justify-between items-center bg-white shadow">
      <Link to="/" className="font-bold">QUIZ GPT 5.0</Link>
      <div className="space-x-3">
        <Link to="/quiz">Làm bài</Link>
        <Link to="/leaderboard">Xếp hạng</Link>
        {user ? <button onClick={onLogout} className="ml-2">Đăng xuất</button> : <Link to="/login">Đăng nhập</Link>}
      </div>
    </nav>
  )
}

function Home(){
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">Chào mừng đến QUIZ GPT 5.0</h1>
      <p className="mt-3">Làm đề, theo dõi tiến bộ và tham gia thi trực tiếp.</p>
    </div>
  )
}

function Login({ onLogin }){
  const [form, setForm] = useState({ username: '', password: '' })
  const nav = useNavigate()
  async function submit(e){
    e.preventDefault()
    try{
      const r = await axios.post(API + '/auth/login', form)
      localStorage.setItem('token', r.data.token)
      onLogin(r.data.user)
      nav('/quiz')
    }catch(err){ alert(err.response?.data?.error || 'Lỗi') }
  }
  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Đăng nhập</h2>
      <form onSubmit={submit} className="flex flex-col gap-2">
        <input placeholder="Tên tài khoản" value={form.username} onChange={e=>setForm({...form, username:e.target.value})} className="border p-2" />
        <input placeholder="Mật khẩu" type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})} className="border p-2" />
        <button className="bg-blue-600 text-white py-2 rounded mt-2">Đăng nhập</button>
      </form>
    </div>
  )
}

function QuizList(){
  const [quizzes, setQuizzes] = useState([])
  useEffect(()=>{
    const token = localStorage.getItem('token')
    axios.get('/api/quiz/list', { headers: { Authorization: `Bearer ${token}` } }).then(r=>setQuizzes(r.data.quizzes)).catch(()=>{})
  },[])
  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold">Danh sách đề</h2>
      <ul className="mt-4 space-y-2">
        {quizzes.map(q=> (
          <li key={q.id} className="p-3 border rounded flex justify-between items-center">
            <div>
              <div className="font-medium">{q.title}</div>
              <div className="text-sm opacity-70">{new Date(q.createdAt).toLocaleString()}</div>
            </div>
            <Link to={`/quiz/${q.id}`} className="bg-green-600 text-white px-3 py-1 rounded">Làm</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function QuizPage(){
  const [quiz, setQuiz] = useState(null)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers] = useState([])
  const token = localStorage.getItem('token')
  const id = window.location.pathname.split('/').pop()

  useEffect(()=>{
    if(!token) return
    axios.get(`/api/quiz/${id}`, { headers: { Authorization: `Bearer ${token}` } }).then(r=>setQuiz(r.data.quiz)).catch(()=>{})
  },[id])

  if(!quiz) return <div className="p-6">Đang tải đề...</div>

  function choose(i){
    setSelected(i)
    setAnswers([...answers, { questionId: quiz.questions[index].id, chosenIndex: i }])
    setTimeout(()=>{
      setSelected(null)
      if(index+1 < quiz.questions.length) setIndex(index+1)
      else submit()
    }, 700)
  }

  async function submit(){
    try{
      const r = await axios.post('/api/quiz/submit', { quizId: quiz.id, answers, timeMs: 0 }, { headers: { Authorization: `Bearer ${token}` } })
      alert('Kết quả: ' + r.data.result.score + '/10')
      window.location.href = '/'
    }catch(err){ alert('Lỗi nộp bài') }
  }

  const q = quiz.questions[index]
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h3 className="text-lg">{quiz.title}</h3>
      <div className="mt-4 p-4 border rounded">
        <div className="font-semibold">Câu {index+1}: {q.text}</div>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {q.options.map((opt,i)=> (
            <button key={i} onClick={()=>choose(i)} className={`p-3 border rounded ${selected===i? 'bg-blue-200':''}`}>{opt}</button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function App(){
  const [user, setUser] = useState(null)
  useEffect(()=>{
    const token = localStorage.getItem('token')
    if(token){
      // optional: decode token to set user
    }
  },[])

  function logout(){ localStorage.removeItem('token'); setUser(null); window.location.href='/' }

  return (
    <Router>
      <Navbar user={user} onLogout={logout} />
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/login' element={<Login onLogin={setUser}/> } />
        <Route path='/quiz' element={<QuizList/>} />
        <Route path='/quiz/:id' element={<QuizPage/>} />
      </Routes>
    </Router>
  )
}
