import { AlertTriangle, Bus } from 'lucide-react';
import { AIRPORT_TIPS, HOLIDAY_MATRIX } from '../data/holidayTransit';

function badge(v) {
  if (v === 'O') return <span className="inline-block rounded-md bg-emerald-100 text-emerald-800 font-extrabold px-1.5 py-0.5 text-[11px]">O</span>;
  if (v === 'X') return <span className="inline-block rounded-md bg-rose-100 text-rose-700 font-extrabold px-1.5 py-0.5 text-[11px]">휴관</span>;
  return <span className="inline-block rounded-md bg-amber-100 text-amber-800 font-extrabold px-1.5 py-0.5 text-[11px]">{v}</span>;
}

export function HolidayTransitTab() {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2.5">
        <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="text-[15px] font-extrabold text-rose-900">12/27–31 연말(年末年始) 휴관 핵심 요약!</h2>
          <p className="text-[13px] text-rose-900/90 leading-[1.55]">
            <strong>곤충관</strong>과 <strong>아사동물공원(파충류관)</strong>은 <strong>12/29(화)부터 휴관</strong>이라 <strong>12/27(일)·12/28(월)</strong>에 반드시 먼저 다녀와야 합니다! 또한 <strong>미야지마 수족관</strong>은 2026.12–2027.03 장기 휴관 중이라 Day 3에 <strong>모토마치 수족관(파세라 7F)</strong>을 배치했습니다.
          </p>
        </div>
      </div>

      <section className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70 space-y-3">
        <h3 className="text-[15.5px] font-extrabold text-slate-900">📅 12/27–31 주요 명소 영업표</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-2 font-bold">장소</th>
                <th className="py-2 px-1 text-center">27일</th>
                <th className="py-2 px-1 text-center">28월</th>
                <th className="py-2 px-1 text-center">29화</th>
                <th className="py-2 px-1 text-center">30수</th>
                <th className="py-2 px-1 text-center">31목</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {HOLIDAY_MATRIX.map((r) => (
                <tr key={r.name}>
                  <td className="py-2.5 pr-2">
                    <div className="font-bold text-slate-900 leading-snug">{r.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{r.note}</div>
                  </td>
                  <td className="py-2 px-1 text-center">{badge(r.d27)}</td>
                  <td className="py-2 px-1 text-center">{badge(r.d28)}</td>
                  <td className="py-2 px-1 text-center">{badge(r.d29)}</td>
                  <td className="py-2 px-1 text-center">{badge(r.d30)}</td>
                  <td className="py-2 px-1 text-center">{badge(r.d31)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70 space-y-2.5">
        <div className="flex items-center gap-2">
          <Bus className="w-5 h-5 text-emerald-600" />
          <h3 className="text-[15.5px] font-extrabold text-slate-900">✈️ 공항 리무진 & 귀국(12/31 10:30) 팁</h3>
        </div>
        <ul className="space-y-1.5 text-[13.5px] text-slate-700 leading-[1.55] list-disc pl-4">
          {AIRPORT_TIPS.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      </section>
    </div>
  );
}
