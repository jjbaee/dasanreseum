import { Link } from 'react-router-dom'
import { BookOpen, HeartHandshake, Users2, Rocket, ArrowRight } from 'lucide-react'

function HeroIllustration() {
  return (
    <svg viewBox="0 0 480 260" className="w-full h-auto" role="img" aria-label="새로운 지평을 향해 걸어가는 길과 떠오르는 해를 표현한 일러스트">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F3E6D0" />
          <stop offset="100%" stopColor="#EAF4EC" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="480" height="260" rx="24" fill="url(#skyGrad)" />
      {/* 해 */}
      <circle cx="240" cy="150" r="54" fill="#B8863B" opacity="0.9" />
      <g stroke="#8F6526" strokeWidth="2.5" strokeLinecap="round" opacity="0.6">
        <line x1="240" y1="70" x2="240" y2="86" />
        <line x1="180" y1="92" x2="192" y2="102" />
        <line x1="300" y1="92" x2="288" y2="102" />
      </g>
      {/* 지평선 */}
      <line x1="24" y1="184" x2="456" y2="184" stroke="#3F8F5F" strokeWidth="3" strokeLinecap="round" />
      {/* 길 */}
      <path d="M40 260 C 140 190, 180 210, 240 184 S 380 150, 456 120" fill="none" stroke="#2F7048" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 14" />
      {/* 새싹 */}
      <g transform="translate(56,168)">
        <path d="M0 16 C 0 4, 10 0, 10 0 C 10 0, 20 4, 20 16 Z" fill="#5B9AA0" />
        <line x1="10" y1="16" x2="10" y2="24" stroke="#2F7048" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      {/* 새들 */}
      <g stroke="#8F6526" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.7">
        <path d="M330 60 q6 -8 12 0 q6 -8 12 0" />
        <path d="M360 80 q5 -7 10 0 q5 -7 10 0" />
      </g>
    </svg>
  )
}

const pillars = [
  {
    icon: BookOpen,
    title: '지적 멘토링',
    desc: '풍부한 경륜을 가진 멤버들이 서로의 지식과 통찰을 나누며, 은퇴 이후에도 배움을 이어갈 수 있도록 돕습니다.',
  },
  {
    icon: HeartHandshake,
    title: '심리적 멘토링',
    desc: '은퇴 전후에 겪는 정체성의 변화와 심리적 공백을, 서로의 경험을 나누며 함께 다독이고 이겨냅니다.',
  },
  {
    icon: Users2,
    title: '멤버 간 소통',
    desc: '같은 시기를 지나는 동료들과 꾸준히 교류하며, 혼자가 아니라 함께 이 시기를 통과하고 있음을 확인합니다.',
  },
  {
    icon: Rocket,
    title: '도전적 프로젝트',
    desc: '멈추지 않는 도전을 서로 독려합니다. 새로운 시도와 프로젝트를 통해 은퇴 이후의 삶에 방향성을 더합니다.',
  },
]

export default function Home() {
  return (
    <div className="space-y-12">
      {/* 히어로 */}
      <section>
        <p className="text-amber-dark font-bold text-base mb-2">다산소사이어티 재단 · 다산리세움</p>
        <h1 className="font-hero text-4xl md:text-5xl leading-tight text-plum mb-4">
          은퇴란,<br className="md:hidden" /> 무엇인가
        </h1>
        <p className="text-lg text-plum leading-relaxed max-w-2xl">
          2026년 현재, 은퇴 생활의 전후를 지나는 엘리트 시니어들이 사회적으로 어떤 솔루션을
          만들어갈 것인가 — 그 방향성을 함께 그려가는 활동이 바로{' '}
          <span className="font-bold text-amber-dark">다산리세움</span>입니다.
        </p>
        <div className="mt-6 rounded-xl2 overflow-hidden shadow-warm bg-white p-3">
          <HeroIllustration />
        </div>
      </section>

      {/* 소개 */}
      <section className="bg-white rounded-xl2 shadow-warm p-6 md:p-8">
        <h2 className="font-display text-2xl font-bold text-plum mb-4">다산리세움을 소개합니다</h2>
        <div className="space-y-4 text-lg text-plum leading-relaxed">
          <p>
            다산리세움은 <span className="font-bold">다산소사이어티 재단</span>의 활동입니다.
            은퇴를 앞두었거나 이미 은퇴생활을 시작한 엘리트 시니어들이, 슬기로운 은퇴생활을
            할 수 있도록 지적·심리적 멘토링을 제공하는 공간입니다.
          </p>
          <p>
            멤버들끼리의 소통을 통해 서로를 다독이고, 나아가 도전적인 프로젝트를 진행하도록
            독려하는 것이 다산리세움의 핵심입니다. 은퇴는 끝이 아니라, 새로운 방향을 함께
            만들어가는 시작점이라고 믿습니다.
          </p>
        </div>
      </section>

      {/* 4가지 활동 축 */}
      <section>
        <h2 className="font-display text-2xl font-bold text-plum mb-5">다산리세움이 하는 일</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {pillars.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-xl2 shadow-warm p-6">
              <div className="h-11 w-11 rounded-xl bg-amber-light flex items-center justify-center mb-4">
                <Icon size={22} className="text-amber-dark" />
              </div>
              <h3 className="font-display text-xl font-bold text-plum mb-2">{title}</h3>
              <p className="text-base text-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-amber-light rounded-xl2 p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-plum mb-1">지금 이 순간의 소식이 궁금하다면</h2>
          <p className="text-base text-muted">공지사항에서 다산리세움의 최신 소식을 확인해보세요.</p>
        </div>
        <Link
          to="/notice"
          className="inline-flex items-center justify-center gap-2 bg-amber text-white font-bold rounded-xl px-5 py-3 text-base hover:bg-amber-dark transition-colors shrink-0"
        >
          공지사항 보러가기 <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  )
}
