import { useEffect, useRef, useState } from 'react'
import { Plus, X, Trash2, MessageCircle, ExternalLink, ArrowLeft, Send, Paperclip, Download } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

const CATEGORIES = ['창작', '서평', '유튜브 동영상제작', '유튜브 영상비평']

export default function Journal() {
  const { user, isAdmin } = useAuth()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('전체')
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState(null) // 상세보기 중인 entry

  // 작성 폼 상태
  const [category, setCategory] = useState(CATEGORIES[0])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [attachFile, setAttachFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef(null)

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('journal_entries')
      .select('*, profiles:author_id(name)')
      .order('created_at', { ascending: false })
    setEntries(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = filter === '전체' ? entries : entries.filter((e) => e.category === filter)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    setSaving(true)
    let url = linkUrl.trim()
    if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`

    let file_path = null
    let file_name = null
    if (attachFile) {
      // Supabase Storage 경로(key)는 한글 등 일부 문자를 허용하지 않아
      // 저장 경로는 영문/숫자로 안전하게 만들고, 원래(한글) 파일명은 화면 표시용으로 별도 저장한다.
      const extMatch = attachFile.name.match(/\.[a-zA-Z0-9]+$/)
      const ext = extMatch ? extMatch[0] : ''
      const safeId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`
      const path = `${user.id}/${safeId}`
      const { error: uploadError } = await supabase.storage.from('journal-files').upload(path, attachFile)
      if (uploadError) {
        alert('첨부파일 업로드 실패: ' + uploadError.message)
        setSaving(false)
        return
      }
      file_path = path
      file_name = attachFile.name
    }

    await supabase.from('journal_entries').insert({
      author_id: user.id,
      category,
      title: title.trim(),
      content: content.trim(),
      link_url: url || null,
      file_path,
      file_name,
    })
    setSaving(false)
    setTitle(''); setContent(''); setLinkUrl(''); setCategory(CATEGORIES[0]); setAttachFile(null); setShowForm(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
    load()
  }

  const handleDelete = async (id) => {
    if (!confirm('이 저널 글을 삭제할까요? 댓글도 함께 삭제돼요.')) return
    const target = entries.find((e) => e.id === id)
    if (target?.file_path) {
      await supabase.storage.from('journal-files').remove([target.file_path])
    }
    await supabase.from('journal_entries').delete().eq('id', id)
    setSelected(null)
    load()
  }

  if (selected) {
    return (
      <JournalDetail
        entry={selected}
        onBack={() => { setSelected(null); load() }}
        onDelete={handleDelete}
        canDelete={selected.author_id === user.id || isAdmin}
      />
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5 gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-plum">저널</h1>
          <p className="text-base text-muted mt-0.5">창작 · 서평 · 유튜브 활동을 나눠요</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 bg-amber text-white rounded-xl px-4 py-2.5 text-base font-bold hover:bg-amber-dark transition-colors shrink-0"
        >
          <Plus size={18} /> 글쓰기
        </button>
      </div>

      {/* 카테고리 필터 */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-5 -mx-1 px-1">
        {['전체', ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`shrink-0 rounded-full px-4 py-2 text-base font-bold transition-colors ${
              filter === c ? 'bg-amber text-white' : 'bg-white text-muted border border-tan hover:bg-amber-light'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <p className="text-muted text-base">불러오는 중...</p>}
      {!loading && filtered.length === 0 && (
        <div className="text-center py-16 text-muted">
          <p className="text-4xl mb-2">📓</p>
          <p className="text-base">아직 등록된 글이 없어요. 첫 활동을 나눠보세요!</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((entry) => (
          <button
            key={entry.id}
            onClick={() => setSelected(entry)}
            className="w-full text-left bg-white rounded-xl2 p-5 shadow-warm hover:shadow-warm-lg transition-shadow"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-sm font-bold text-amber-dark bg-amber-light rounded-full px-2.5 py-1">
                {entry.category}
              </span>
              {entry.link_url && <ExternalLink size={14} className="text-muted" />}
              {entry.file_path && <Paperclip size={14} className="text-muted" />}
            </div>
            <h3 className="font-display font-bold text-lg text-plum mb-1">{entry.title}</h3>
            <p className="text-base text-muted line-clamp-2">{entry.content}</p>
            <p className="text-sm text-muted mt-3">
              {entry.profiles?.name ?? '회원'} · {new Date(entry.created_at).toLocaleDateString('ko-KR')}
            </p>
          </button>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-plum/30 flex items-end md:items-center justify-center z-20 p-0 md:p-4">
          <div className="bg-white rounded-t-2xl md:rounded-xl2 w-full md:max-w-md p-6 shadow-warm-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-plum">저널 작성</h2>
              <button onClick={() => setShowForm(false)} className="text-muted hover:text-plum"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-full px-3.5 py-2 text-base font-bold transition-colors ${
                      category === c ? 'bg-amber text-white' : 'bg-cream text-muted border border-tan'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <input
                type="text" placeholder="제목" value={title} onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-tan px-4 py-2.5 text-base focus:border-amber focus:outline-none"
              />
              <textarea
                placeholder="내용을 입력하세요" value={content} onChange={(e) => setContent(e.target.value)}
                rows={6}
                className="w-full rounded-xl border border-tan px-4 py-2.5 text-base focus:border-amber focus:outline-none resize-none"
              />
              <input
                type="text" placeholder="관련 링크 (유튜브 등, 선택)" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)}
                className="w-full rounded-xl border border-tan px-4 py-2.5 text-base focus:border-amber focus:outline-none"
              />
              <label className="flex items-center gap-2 w-full rounded-xl border border-dashed border-tan px-4 py-2.5 text-base text-muted cursor-pointer hover:bg-cream">
                <Paperclip size={17} className="shrink-0" />
                <span className="truncate">{attachFile ? attachFile.name : '파일 첨부 (선택)'}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => setAttachFile(e.target.files?.[0] ?? null)}
                />
              </label>
              <button
                type="submit" disabled={saving}
                className="w-full bg-amber text-white rounded-xl py-3 text-base font-bold hover:bg-amber-dark transition-colors disabled:opacity-50"
              >
                {saving ? '등록 중...' : '등록하기'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function JournalDetail({ entry, onBack, onDelete, canDelete }) {
  const { user, isAdmin } = useAuth()
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('journal_comments')
      .select('*, profiles:author_id(name)')
      .eq('entry_id', entry.id)
      .order('created_at', { ascending: true })
    setComments(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [entry.id])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setSending(true)
    await supabase.from('journal_comments').insert({
      entry_id: entry.id,
      author_id: user.id,
      content: text.trim(),
    })
    setText('')
    setSending(false)
    load()
  }

  const handleDeleteComment = async (id) => {
    if (!confirm('이 댓글을 삭제할까요?')) return
    await supabase.from('journal_comments').delete().eq('id', id)
    load()
  }

  const handleDownload = async (e) => {
    const { data, error } = await supabase.storage.from('journal-files').download(e.file_path)
    if (error) { alert('다운로드 실패: ' + error.message); return }
    const url = URL.createObjectURL(data)
    const a = document.createElement('a')
    a.href = url; a.download = e.file_name
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1.5 text-base font-bold text-muted hover:text-plum mb-4">
        <ArrowLeft size={18} /> 목록으로
      </button>

      <div className="bg-white rounded-xl2 p-6 shadow-warm mb-5">
        <div className="flex items-start justify-between gap-3 mb-2">
          <span className="text-sm font-bold text-amber-dark bg-amber-light rounded-full px-2.5 py-1">
            {entry.category}
          </span>
          {canDelete && (
            <button onClick={() => onDelete(entry.id)} className="text-muted hover:text-amber-dark shrink-0">
              <Trash2 size={18} />
            </button>
          )}
        </div>
        <h1 className="font-display text-2xl font-bold text-plum mb-2">{entry.title}</h1>
        <p className="text-sm text-muted mb-4">
          {entry.profiles?.name ?? '회원'} · {new Date(entry.created_at).toLocaleDateString('ko-KR')}
        </p>
        <p className="text-lg text-plum leading-relaxed whitespace-pre-wrap">{entry.content}</p>
        {entry.link_url && (
          <a
            href={entry.link_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 mt-4 text-base font-bold text-amber-dark hover:underline"
          >
            <ExternalLink size={17} /> 관련 링크 열기
          </a>
        )}
        {entry.file_path && (
          <button
            onClick={() => handleDownload(entry)}
            className="inline-flex items-center gap-1.5 mt-4 ml-0 text-base font-bold text-amber-dark hover:underline"
          >
            <Download size={17} /> 첨부파일 다운로드 ({entry.file_name})
          </button>
        )}
      </div>

      <h2 className="flex items-center gap-2 font-display font-bold text-lg text-plum mb-3">
        <MessageCircle size={19} /> 피드백 {comments.length > 0 && `(${comments.length})`}
      </h2>

      {loading && <p className="text-muted text-base">불러오는 중...</p>}

      <div className="space-y-2 mb-4">
        {comments.map((c) => (
          <div key={c.id} className="bg-white rounded-xl p-4 shadow-warm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-base text-plum leading-relaxed whitespace-pre-wrap">{c.content}</p>
                <p className="text-sm text-muted mt-1.5">
                  {c.profiles?.name ?? '회원'} · {new Date(c.created_at).toLocaleDateString('ko-KR')}
                </p>
              </div>
              {(c.author_id === user.id || isAdmin) && (
                <button onClick={() => handleDeleteComment(c.id)} className="text-muted hover:text-amber-dark shrink-0">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
        {!loading && comments.length === 0 && (
          <p className="text-muted text-base">아직 피드백이 없어요. 첫 피드백을 남겨보세요.</p>
        )}
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="피드백을 남겨보세요"
          className="flex-1 rounded-xl border border-tan px-4 py-3 text-base focus:border-amber focus:outline-none"
        />
        <button type="submit" disabled={sending} className="bg-amber text-white rounded-xl p-3 hover:bg-amber-dark transition-colors disabled:opacity-50 shrink-0">
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}
