import { useEffect, useState } from 'react'
import { Plus, Trash2, X, Megaphone } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Notice() {
  const { user, isAdmin } = useAuth()
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('notices')
      .select('*, profiles:author_id(name)')
      .order('created_at', { ascending: false })
    setNotices(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    await supabase.from('notices').insert({
      author_id: user.id,
      title: title.trim(),
      content: content.trim(),
    })
    setTitle(''); setContent(''); setShowForm(false)
    load()
  }

  const handleDelete = async (id) => {
    if (!confirm('이 공지를 삭제할까요?')) return
    await supabase.from('notices').delete().eq('id', id)
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-plum">공지사항</h1>
          <p className="text-base text-muted mt-0.5">다산리세움의 소식을 전해드려요</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 bg-amber text-white rounded-xl px-4 py-2.5 text-base font-bold hover:bg-amber-dark transition-colors shrink-0"
          >
            <Plus size={18} /> 공지 작성
          </button>
        )}
      </div>

      {loading && <p className="text-muted text-base">불러오는 중...</p>}
      {!loading && notices.length === 0 && (
        <div className="text-center py-16 text-muted">
          <p className="text-4xl mb-2">📋</p>
          <p className="text-base">아직 등록된 공지가 없어요.</p>
        </div>
      )}

      <div className="space-y-3">
        {notices.map((n) => (
          <div key={n.id} className="bg-white rounded-xl2 p-5 shadow-warm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="flex items-center gap-1 text-sm font-bold text-amber-dark bg-amber-light rounded-full px-2.5 py-1">
                    <Megaphone size={13} /> 공지
                  </span>
                  <h3 className="font-display font-bold text-lg text-plum truncate">{n.title}</h3>
                </div>
                <p className="text-plum text-base leading-relaxed whitespace-pre-wrap">{n.content}</p>
                <p className="text-sm text-muted mt-3">
                  {n.profiles?.name ?? '관리자'} · {new Date(n.created_at).toLocaleDateString('ko-KR')}
                </p>
              </div>
              {isAdmin && (
                <button onClick={() => handleDelete(n.id)} className="text-muted hover:text-amber-dark shrink-0">
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-plum/30 flex items-end md:items-center justify-center z-20 p-0 md:p-4">
          <div className="bg-white rounded-t-2xl md:rounded-xl2 w-full md:max-w-md p-6 shadow-warm-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-plum">새 공지 작성</h2>
              <button onClick={() => setShowForm(false)} className="text-muted hover:text-plum"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text" placeholder="제목" value={title} onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-tan px-4 py-2.5 text-base focus:border-amber focus:outline-none"
              />
              <textarea
                placeholder="내용을 입력하세요" value={content} onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="w-full rounded-xl border border-tan px-4 py-2.5 text-base focus:border-amber focus:outline-none resize-none"
              />
              <button type="submit" className="w-full bg-amber text-white rounded-xl py-3 text-base font-bold hover:bg-amber-dark transition-colors">
                등록하기
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
