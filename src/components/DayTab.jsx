import { useEffect, useMemo, useState } from 'react';
import { Clock, Sparkles, Utensils, Award, TrainFront, BookOpen, Star, ArrowLeftRight, RotateCcw, AlertTriangle, ExternalLink } from 'lucide-react';
import { DAYS, findPlaceByJpName } from '../data/tripData';
import { REGION_GUIDES } from '../data/regionGuides';
import { PlaceActions } from './PlaceActions';
import { DayRouteMap } from './DayRouteMap';

const SLOT_CHOICES_KEY = 'hiroshima_3pax_slot_v1';
const STARRED_KEY = 'hiroshima_3pax_starred_v1';
const SWAPPED_KEY = 'hiroshima_3pax_swapped_v1';

function loadJson(key, fb) { try { const s = localStorage.getItem(key); if (s) return JSON.parse(s); } catch {} return fb; }
function saveJson(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }

function normalizeAlt(r) {
  return { ...r, id: r.id || `alt::${r.jpName}`, note: r.note || [r.walk, r.tag].filter(Boolean).join(' · ') };
}
function mainFromStop(stop) {
  return {
    id: `main::${stop.jpName}`,
    name: stop.title,
    jpName: stop.jpName,
    coords: stop.coords,
    walk: '원래 메인 일정',
    tag: stop.verifiedTag || '기본 메인',
    menu: (stop.recommendedMenus || []).join(' · ') || stop.summary,
    note: stop.summary,
    isOriginalMain: true,
  };
}

const CAT_STYLE = {
  '파충류·곤충': 'bg-emerald-50 text-emerald-800',
  '관광·체험': 'bg-sky-50 text-sky-700',
  '맛집·카페': 'bg-orange-50 text-orange-700',
  '쇼핑·장보기': 'bg-purple-50 text-purple-700',
  '숙소·교통': 'bg-slate-100 text-slate-700',
};

export function DayTab({ selectedDay, setSelectedDay, onCopy, onOpenPlace, onOpenStory, onOpenHoliday }) {
  const [slotChoices, setSlotChoices] = useState(() => loadJson(SLOT_CHOICES_KEY, {}));
  const [starred, setStarred] = useState(() => loadJson(STARRED_KEY, {}));
  const [swapped, setSwapped] = useState(() => loadJson(SWAPPED_KEY, {}));
  const [showStarredOnly, setShowStarredOnly] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => saveJson(SLOT_CHOICES_KEY, slotChoices), [slotChoices]);
  useEffect(() => saveJson(STARRED_KEY, starred), [starred]);
  useEffect(() => saveJson(SWAPPED_KEY, swapped), [swapped]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t); }, [toast]);

  const current = DAYS.find((d) => d.day === selectedDay) || DAYS[0];
  const isStarred = (k, id) => (starred[k] || []).includes(id);

  const toggleStar = (k, id) => {
    setStarred((prev) => {
      const list = prev[k] || [];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      const copy = { ...prev };
      if (next.length) copy[k] = next; else delete copy[k];
      return copy;
    });
  };

  const applySwap = (k, altId, msg) => {
    setSwapped((prev) => {
      const copy = { ...prev };
      if (altId) copy[k] = altId; else delete copy[k];
      setToast({ message: msg, undo: prev });
      return copy;
    });
  };

  const resolvedStops = useMemo(() => {
    return current.stops.map((stop) => {
      let base = { ...stop, activeOptionId: null, isCustomOption: false };
      if (stop.slotOptions && stop.slotOptions.length > 0) {
        const chosenId = slotChoices[stop.id] || stop.slotOptions[0].id;
        const chosen = stop.slotOptions.find((o) => o.id === chosenId) || stop.slotOptions[0];
        base = { ...stop, ...chosen, id: stop.id, time: stop.time, slotOptions: stop.slotOptions, altRestaurants: stop.altRestaurants, activeOptionId: chosen.id, isCustomOption: chosen.id !== stop.slotOptions[0].id };
      }
      if (base.altRestaurants && base.altRestaurants.length > 0) {
        const k = base.id;
        const orig = mainFromStop(base);
        const alts = base.altRestaurants.map(normalizeAlt);
        const activeAlt = swapped[k] ? alts.find((a) => a.id === swapped[k]) : null;
        if (activeAlt) {
          return {
            ...base,
            title: activeAlt.name,
            jpName: activeAlt.jpName,
            coords: activeAlt.coords || base.coords,
            verifiedTag: activeAlt.tag || '교체된 식당',
            highlight: activeAlt.walk || '대안에서 승격',
            summary: activeAlt.menu || activeAlt.note || base.summary,
            recommendedMenus: activeAlt.menu ? [activeAlt.menu] : [],
            isSwapped: true,
            mealKey: k,
            altList: [orig, ...alts.filter((a) => a.id !== activeAlt.id)],
          };
        }
        return { ...base, isSwapped: false, mealKey: k, altList: alts };
      }
      return { ...base, isSwapped: false, mealKey: base.id, altList: [] };
    });
  }, [current, slotChoices, swapped]);

  const starredCount = useMemo(() => Object.values(starred).reduce((s, a) => s + (a?.length || 0), 0), [starred]);
  const changedCount = Object.keys(swapped).length + current.stops.filter((s) => s.slotOptions && slotChoices[s.id] && slotChoices[s.id] !== s.slotOptions[0].id).length;
  const matchingGuide = REGION_GUIDES.find((g) => g.day === current.day);

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {DAYS.map((d) => {
          const active = d.day === selectedDay;
          return (
            <button
              key={d.day}
              type="button"
              onClick={() => setSelectedDay(d.day)}
              className={`shrink-0 flex-1 min-w-[66px] rounded-2xl py-2 px-2 text-center border transition cursor-pointer ${
                active ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <div className="text-[12.5px] font-extrabold">Day {d.day}</div>
              <div className={`text-[10.5px] mt-0.5 ${active ? 'text-emerald-300 font-bold' : 'text-slate-500'}`}>{d.date}</div>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 p-4 text-white shadow-sm space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-flex items-center rounded-lg bg-white/15 px-2 py-0.5 text-[11.5px] font-bold text-emerald-100">{current.weekdayNote}</span>
            <h2 className="text-[18px] font-extrabold leading-snug mt-1.5">{current.theme}</h2>
            <p className="text-[12.5px] text-emerald-100 mt-0.5">{current.point}</p>
          </div>
          <a
            href={`https://www.google.com/search?q=${encodeURIComponent(current.weatherQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-white/15 hover:bg-white/25 px-2.5 py-1.5 text-[12px] font-bold text-white border border-white/25"
          >
            <span>🌤️ 날씨</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={onOpenHoliday} className="inline-flex items-center gap-1 rounded-xl bg-white text-slate-900 px-3 py-1.5 text-[12px] font-extrabold cursor-pointer">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-500" /> 연말 휴관표 보기
          </button>
          {matchingGuide && (
            <button type="button" onClick={() => onOpenStory(current.day)} className="inline-flex items-center gap-1 rounded-xl bg-amber-400/25 text-white border border-amber-200/40 px-3 py-1.5 text-[12px] font-bold cursor-pointer">
              <BookOpen className="w-3.5 h-3.5" /> 6살 이야기·퀴즈
            </button>
          )}
        </div>
      </div>

      {(starredCount > 0 || changedCount > 0) && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-slate-200">
          <button
            type="button"
            onClick={() => setShowStarredOnly((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-bold border cursor-pointer ${
              showStarredOnly ? 'bg-amber-500 text-white border-amber-500' : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${showStarredOnly ? 'fill-white' : 'fill-amber-400 text-amber-500'}`} />
            관심 후보 ({starredCount})
          </button>
          <button
            type="button"
            onClick={() => { setSlotChoices({}); setStarred({}); setSwapped({}); setShowStarredOnly(false); }}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-500 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 초기화
          </button>
        </div>
      )}

      <DayRouteMap day={current.day} stops={resolvedStops} />

      <section className="space-y-2.5">
        <div className="flex items-center gap-1.5 px-1">
          <TrainFront className="w-4 h-4 text-slate-700" />
          <h3 className="text-[14.5px] font-extrabold text-slate-900">이동수단 · 승강장 · 팁</h3>
        </div>
        {current.transits.map((t) => (
          <div key={t.id} className="rounded-2xl bg-white p-3.5 shadow-sm border border-slate-200/70 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="text-[14px] font-extrabold text-slate-900 leading-snug">{t.title}</div>
              <span className="shrink-0 rounded-lg bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">{t.mode}</span>
            </div>
            <p className="text-[12.5px] text-slate-700">🚏 {t.platform}</p>
            <p className="text-[12.5px] text-slate-600">🕒 {t.schedule}</p>
            <p className="text-[12.5px] text-emerald-900 bg-emerald-50/70 rounded-lg px-2.5 py-1.5">💡 {t.tip}</p>
            {t.liveMap && (
              <a href={t.liveMap.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-[12px] font-bold text-white">
                <TrainFront className="w-3.5 h-3.5 text-emerald-300" />
                <span>{t.liveMap.label}</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
            )}
          </div>
        ))}
      </section>

      <section className="space-y-3">
        {resolvedStops.map((stop, idx) => {
          const catCls = CAT_STYLE[stop.category] || 'bg-slate-100 text-slate-700';
          const linked = findPlaceByJpName(stop.jpName);
          const visibleAlts = showStarredOnly ? stop.altList.filter((a) => isStarred(stop.mealKey, a.id)) : stop.altList;
          return (
            <article key={stop.id} className={`rounded-2xl bg-white p-4 shadow-sm border space-y-3 ${stop.isSwapped ? 'border-amber-300 ring-1 ring-amber-200/70' : stop.isCustomOption ? 'border-sky-300 ring-1 ring-sky-200/70' : 'border-slate-200/70'}`}>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-extrabold text-white ${stop.isSwapped ? 'bg-amber-600' : stop.isCustomOption ? 'bg-sky-600' : 'bg-emerald-600'}`}>{idx + 1}</span>
                  <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-slate-600"><Clock className="w-3.5 h-3.5" />{stop.time}</span>
                  <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${catCls}`}>{stop.category}</span>
                </div>
                {stop.isSwapped && (
                  <button type="button" onClick={() => applySwap(stop.mealKey, null, '원래 메인으로 복원됨')} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11.5px] font-bold text-slate-700 cursor-pointer">
                    <RotateCcw className="w-3 h-3" /> 복원
                  </button>
                )}
              </div>

              {stop.slotOptions && stop.slotOptions.length > 0 && (
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {stop.slotOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSlotChoices((prev) => ({ ...prev, [stop.id]: opt.id }))}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold border cursor-pointer ${
                        opt.id === stop.activeOptionId ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {opt.shortLabel}
                    </button>
                  ))}
                </div>
              )}

              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[16.5px] font-extrabold text-slate-900 leading-snug">{stop.title}</h3>
                  {linked && (
                    <button type="button" onClick={() => onOpenPlace(stop.jpName, current.day)} className="shrink-0 rounded-lg bg-slate-100 hover:bg-emerald-50 px-2 py-1 text-[11px] font-bold text-slate-600 cursor-pointer">
                      상세 →
                    </button>
                  )}
                </div>
                <p className="text-[12px] text-slate-500 mt-0.5">🇯🇵 {stop.jpName}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {stop.verifiedTag && <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11.5px] font-bold text-emerald-800"><Award className="w-3 h-3" />{stop.verifiedTag}</span>}
                  {stop.highlight && <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11.5px] font-bold text-amber-900"><Sparkles className="w-3 h-3" />{stop.highlight}</span>}
                </div>
                <p className="mt-2 text-[14px] text-slate-700 leading-[1.6]">{stop.summary}</p>
              </div>

              {stop.recommendedMenus && stop.recommendedMenus.length > 0 && (
                <div className="rounded-xl bg-orange-50/70 border border-orange-200/70 p-3 space-y-1">
                  <div className="flex items-center gap-1 text-[12px] font-extrabold text-orange-900"><Utensils className="w-3.5 h-3.5" /> 추천 메뉴</div>
                  <ul className="space-y-1 text-[13px] text-orange-950/90 list-disc pl-4">
                    {stop.recommendedMenus.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                </div>
              )}

              {stop.tips && stop.tips.length > 0 && (
                <ul className="space-y-1 rounded-xl bg-slate-50 border border-slate-100 p-3 text-[13px] text-slate-700">
                  {stop.tips.map((tip, i) => <li key={i}>• {tip}</li>)}
                </ul>
              )}

              {visibleAlts.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-[12px] font-extrabold text-slate-600">🍽️ 대체 식당 (☆ 관심 / 🔄 메인 교체)</div>
                  {visibleAlts.map((alt) => {
                    const st = isStarred(stop.mealKey, alt.id);
                    return (
                      <div key={alt.id} className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-extrabold text-slate-900">{alt.name}</div>
                            <div className="text-[11.5px] text-slate-500">{alt.note}</div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button type="button" onClick={() => toggleStar(stop.mealKey, alt.id)} className={`rounded-lg p-1.5 border cursor-pointer ${st ? 'bg-amber-50 border-amber-300 text-amber-500' : 'bg-white border-slate-200 text-slate-400'}`}>
                              <Star className={`w-3.5 h-3.5 ${st ? 'fill-amber-400' : ''}`} />
                            </button>
                            <button type="button" onClick={() => applySwap(stop.mealKey, alt.isOriginalMain ? null : alt.id, alt.isOriginalMain ? '원래 메인으로 복원됨' : '메인 식당 교체됨')} className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2 py-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
                              <ArrowLeftRight className="w-3 h-3" /> {alt.isOriginalMain ? '복원' : '메인으로'}
                            </button>
                          </div>
                        </div>
                        {alt.menu && <p className="text-[12.5px] text-slate-700">{alt.menu}</p>}
                        <PlaceActions jpName={alt.jpName} onCopy={onCopy} compact />
                      </div>
                    );
                  })}
                </div>
              )}

              <PlaceActions jpName={stop.jpName} onCopy={onCopy} />
            </article>
          );
        })}
      </section>

      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-900/95 px-4 py-3 text-[13.5px] font-semibold text-white shadow-xl">
            <span className="truncate">{toast.message}</span>
            {toast.undo && (
              <button type="button" onClick={() => { setSwapped(toast.undo); setToast(null); }} className="shrink-0 rounded-lg bg-white/20 px-2.5 py-1 text-[12px] font-bold cursor-pointer">
                실행취소
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
