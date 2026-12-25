import { useState } from 'react';
import { ArrowLeft, BookOpen, HelpCircle } from 'lucide-react';
import { REGION_GUIDES } from '../data/regionGuides';

export function StoryGuideTab({ focusDay, onReturnToDay }) {
  const [revealed, setRevealed] = useState({});
  return (
    <div className="space-y-4">
      {focusDay && onReturnToDay && (
        <button type="button" onClick={onReturnToDay} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-[13px] font-bold text-white cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Day {focusDay} 일정으로 돌아가기
        </button>
      )}
      <div className="rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-slate-900 p-4 text-white">
        <h2 className="text-[17px] font-extrabold flex items-center gap-1.5"><BookOpen className="w-5 h-5" /> 6살 아이와 함께 읽는 히로시마 도감</h2>
        <p className="text-[13px] text-emerald-100 mt-1">비행기·전철 안에서 퀴즈 맞추며 떠나는 파충류·곤충·사슴 이야기!</p>
      </div>
      {REGION_GUIDES.map((g) => (
        <article key={g.id} className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/80 space-y-3">
          <div>
            <span className="inline-block rounded-lg bg-emerald-50 px-2.5 py-0.5 text-[12px] font-extrabold text-emerald-700">{g.dayLabel}</span>
            <h3 className="mt-1.5 text-[18px] font-extrabold text-slate-900">{g.emoji} {g.region}</h3>
            <p className="text-[13px] text-slate-500 font-semibold">{g.subtitle}</p>
          </div>
          <p className="text-[14px] text-slate-700 leading-[1.65] bg-slate-50 p-3.5 rounded-xl border border-slate-100">{g.overview}</p>
          <div className="rounded-xl bg-indigo-50/80 border border-indigo-200 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-indigo-900"><HelpCircle className="w-4 h-4" /> 6살 미니 퀴즈!</div>
            <p className="text-[14.5px] font-bold text-slate-900">Q. {g.quiz.q}</p>
            <button type="button" onClick={() => setRevealed((p) => ({ ...p, [g.id]: !p[g.id] }))} className="w-full rounded-xl bg-indigo-600 py-2 text-[13px] font-extrabold text-white cursor-pointer">
              {revealed[g.id] ? '정답 숨기기' : '👀 정답 확인하기!'}
            </button>
            {revealed[g.id] && <p className="text-[14.5px] font-extrabold text-indigo-800 bg-white p-2.5 rounded-xl border border-indigo-200">✅ {g.quiz.a}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}
