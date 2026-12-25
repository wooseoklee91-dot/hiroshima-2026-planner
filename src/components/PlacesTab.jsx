import { useEffect, useMemo, useState } from 'react';
import { Search, X, ArrowLeft, Clock, Wallet } from 'lucide-react';
import { PLACES } from '../data/tripData';
import { PlaceActions } from './PlaceActions';

const CATEGORIES = ['전체', '파충류·곤충', '관광·체험', '맛집·카페', '쇼핑·장보기', '숙소·교통'];
const CAT_BADGE = {
  '파충류·곤충': 'bg-emerald-50 text-emerald-800',
  '관광·체험': 'bg-sky-50 text-sky-700',
  '맛집·카페': 'bg-orange-50 text-orange-700',
  '쇼핑·장보기': 'bg-purple-50 text-purple-700',
  '숙소·교통': 'bg-slate-100 text-slate-700',
};

export function PlacesTab({ onCopy, placeFocus, onReturnToDay }) {
  const [category, setCategory] = useState('전체');
  const [query, setQuery] = useState('');
  const [highlightedId, setHighlightedId] = useState(null);

  useEffect(() => {
    if (!placeFocus) { setHighlightedId(null); return; }
    if (placeFocus.placeId) {
      setCategory('전체');
      setQuery('');
      setHighlightedId(placeFocus.placeId);
      const t = setTimeout(() => {
        const el = document.getElementById(`place-card-${placeFocus.placeId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 90);
      return () => clearTimeout(t);
    }
  }, [placeFocus]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLACES.filter((p) => {
      if (category !== '전체' && p.category !== category) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.jpName.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.dayTag.toLowerCase().includes(q);
    });
  }, [category, query]);

  return (
    <div className="space-y-4">
      {placeFocus?.fromDay && onReturnToDay && (
        <div className="sticky top-[120px] z-20">
          <button type="button" onClick={onReturnToDay} className="w-full flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-[14px] font-extrabold text-white shadow-lg cursor-pointer">
            <ArrowLeft className="w-4 h-4 text-emerald-300" /> Day {placeFocus.fromDay} 일정으로 돌아가기
          </button>
        </div>
      )}

      <div className="relative">
        <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="곤충관, 파충류, 도롱뇽, 수족관, 오코노미야키 검색..."
          className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-10 py-3 text-[15px]"
        />
        {query && (
          <button type="button" onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-[13px] font-bold border cursor-pointer ${
              cat === category ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <p className="text-[13px] font-semibold text-slate-500 px-1">총 {filtered.length}곳 표시 중</p>

      <div className="space-y-3">
        {filtered.map((place) => (
          <article key={place.id} id={`place-card-${place.id}`} className={`rounded-2xl bg-white p-4 shadow-sm border ${highlightedId === place.id ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-slate-200/70'}`}>
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${CAT_BADGE[place.category] || 'bg-slate-100 text-slate-700'}`}>{place.category}</span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">{place.dayTag}</span>
            </div>
            <h3 className="text-[16px] font-extrabold text-slate-900">{place.name}</h3>
            <p className="text-[12px] text-slate-500 mt-0.5">🇯🇵 {place.jpName}</p>
            <p className="text-[13.5px] text-slate-700 mt-2 leading-[1.6]">{place.desc}</p>
            <div className="mt-2 space-y-1 text-[12.5px] text-slate-600">
              {place.hours && <div className="flex items-start gap-1.5"><Clock className="w-3.5 h-3.5 mt-0.5 text-emerald-600 shrink-0" /><span>{place.hours}</span></div>}
              {place.fee && <div className="flex items-start gap-1.5"><Wallet className="w-3.5 h-3.5 mt-0.5 text-amber-600 shrink-0" /><span>{place.fee}</span></div>}
            </div>
            <PlaceActions jpName={place.jpName} onCopy={onCopy} />
          </article>
        ))}
      </div>
    </div>
  );
}
