import { useEffect, useState } from 'react';
import { CheckSquare, Languages, Copy, Plus, Trash2, RotateCcw, CheckCircle2 } from 'lucide-react';
import { INITIAL_CHECKLIST, JAPANESE_PHRASES } from '../data/tripData';

const CHECKLIST_KEY = 'hiroshima_3pax_2026_checklist_v1';

export function PhraseChecklistTab({ onCopy }) {
  const [subTab, setSubTab] = useState('checklist');
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_CHECKLIST;
  });
  const [newText, setNewText] = useState('');

  useEffect(() => {
    try { localStorage.setItem(CHECKLIST_KEY, JSON.stringify(items)); } catch {}
  }, [items]);

  const completed = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((completed / items.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 shadow-xs border border-slate-200/80">
        <button
          type="button"
          onClick={() => setSubTab('checklist')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13.5px] font-extrabold cursor-pointer ${
            subTab === 'checklist' ? 'bg-emerald-600 text-white' : 'text-slate-600'
          }`}
        >
          <CheckSquare className="w-4 h-4" /> 체크리스트
        </button>
        <button
          type="button"
          onClick={() => setSubTab('phrases')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13.5px] font-extrabold cursor-pointer ${
            subTab === 'phrases' ? 'bg-emerald-600 text-white' : 'text-slate-600'
          }`}
        >
          <Languages className="w-4 h-4" /> 실전 일본어
        </button>
      </div>

      {subTab === 'checklist' ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h2 className="text-[17px] font-extrabold text-slate-900">출발 전 체크리스트</h2>
              </div>
              <span className="text-[15px] font-extrabold text-emerald-600">{completed}/{items.length} ({pct}%)</span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[12.5px] text-slate-500">
              <span>자동 저장됩니다.</span>
              <button type="button" onClick={() => setItems(INITIAL_CHECKLIST)} className="inline-flex items-center gap-1 font-semibold text-slate-600 cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5" /> 초기화
              </button>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newText.trim()) return;
              setItems((prev) => [...prev, { id: `u-${Date.now()}`, text: newText.trim(), done: false }]);
              setNewText('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="준비물 또는 메모 추가..."
              className="flex-1 min-w-0 rounded-xl bg-white border border-slate-200 px-3.5 py-3 text-[14.5px]"
            />
            <button type="submit" className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-3 text-[14.5px] font-bold text-white cursor-pointer">
              <Plus className="w-4 h-4" /> 추가
            </button>
          </form>

          <div className="space-y-2.5">
            {items.map((item) => (
              <div key={item.id} className={`flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm border ${item.done ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200/70'}`}>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, done: !it.done } : it)))}
                  className="mt-1 w-5 h-5 rounded accent-emerald-600 shrink-0 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, done: !it.done } : it)))}
                  className={`flex-1 text-left text-[14.5px] leading-[1.55] cursor-pointer ${item.done ? 'line-through text-slate-400' : 'font-medium text-slate-800'}`}
                >
                  {item.text}
                </button>
                <button type="button" onClick={() => setItems((prev) => prev.filter((it) => it.id !== item.id))} className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {JAPANESE_PHRASES.map((p) => (
            <div key={p.id} className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70 space-y-1.5">
              <span className="inline-block rounded-md bg-emerald-50 text-emerald-800 px-2 py-0.5 text-[11px] font-bold">{p.cat}</span>
              <div className="text-[14.5px] font-extrabold text-slate-900">{p.ko}</div>
              <div className="text-[15.5px] font-bold text-emerald-900 bg-slate-50 rounded-xl p-2.5 border border-slate-100" lang="ja">{p.jp}</div>
              <div className="text-[12.5px] text-slate-500">🗣️ {p.pron}</div>
              <button
                type="button"
                onClick={() => onCopy(p.jp)}
                className="mt-1 inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-[12.5px] font-bold text-slate-800 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> 일본어 복사 (기사님/직원 보여주기)
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
