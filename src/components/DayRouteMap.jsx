import { Component, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, Layers, RotateCcw } from 'lucide-react';

class MapErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center text-[13px] text-slate-600">지도를 불러오지 못했습니다.</div>;
    }
    return this.props.children;
  }
}

function LeafletCanvas({ day, activePins }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const pinsKey = activePins.map((p) => `${p.uid}-${p.kind}-${p.isSwapped ? 's' : 'n'}-${p.isCustomOption ? 'c' : 'b'}-${p.jpName}`).join('|');

  useEffect(() => {
    const el = containerRef.current;
    if (!el || activePins.length === 0) return;
    try {
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
      if (el._leaflet_id) el._leaflet_id = null;

      const map = L.map(el, { zoomControl: true, scrollWheelZoom: false, attributionControl: false, fadeAnimation: false, zoomAnimation: false });
      mapRef.current = map;
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(map);

      const allLatLngs = [];
      const mainLatLngs = [];
      let mainCounter = 0;

      activePins.forEach((pin) => {
        const [lat, lng] = pin.coords;
        allLatLngs.push([lat, lng]);
        if (pin.kind === 'main') { mainLatLngs.push([lat, lng]); mainCounter += 1; }
        const bg = pin.kind === 'main' ? (pin.isSwapped ? '#D97706' : pin.isCustomOption ? '#0284C7' : '#059669') : '#EA580C';
        const badgeText = pin.kind === 'main' ? String(mainCounter) : '🍽';

        const icon = L.divIcon({
          className: 'custom-numbered-pin',
          html: `<div style="width:28px;height:28px;border-radius:9999px;background:${bg};color:#fff;font-weight:800;font-size:${pin.kind === 'main' ? '13px' : '12px'};display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(15,23,42,.35);">${badgeText}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        L.marker([lat, lng], { icon })
          .addTo(map)
          .bindPopup(`<div style="font-family:Pretendard,sans-serif;line-height:1.45;"><div style="font-size:11px;color:${bg};font-weight:700;">${pin.kind === 'main' ? `#${mainCounter} · ${pin.subLabel}` : `🍽️ 대체 · ${pin.subLabel}`}</div><div style="font-size:13.5px;font-weight:800;color:#0F172A;margin-top:2px;">${pin.label}</div><div style="font-size:11.5px;color:#64748B;margin-top:2px;">${pin.jpName}</div></div>`);
      });

      if (mainLatLngs.length >= 2) {
        L.polyline(mainLatLngs, { color: '#059669', weight: 3, opacity: 0.72, dashArray: '6, 8' }).addTo(map);
      }
      if (allLatLngs.length >= 2) map.fitBounds(L.latLngBounds(allLatLngs), { padding: [30, 30], maxZoom: 15, animate: false });
      else if (allLatLngs.length === 1) map.setView(allLatLngs[0], 14, { animate: false });
    } catch (err) { console.error(err); }

    return () => { try { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; } } catch {} };
  }, [day, pinsKey]);

  return <div ref={containerRef} className="w-full h-[230px] rounded-xl overflow-hidden border border-slate-200 z-0 relative bg-slate-100" />;
}

export function DayRouteMap({ day, stops }) {
  const [showAlt, setShowAlt] = useState(false);
  const pins = useMemo(() => {
    const mainPins = [];
    const altPins = [];
    stops.forEach((s, idx) => {
      if (s.coords) mainPins.push({ uid: `m-${day}-${idx}`, kind: 'main', label: s.title, jpName: s.jpName, coords: s.coords, subLabel: s.time, isSwapped: Boolean(s.isSwapped), isCustomOption: Boolean(s.isCustomOption) });
      (s.altList || s.altRestaurants || []).forEach((r, rIdx) => {
        if (r.coords && !r.isOriginalMain) altPins.push({ uid: `r-${day}-${idx}-${rIdx}`, kind: 'restaurant', label: r.name, jpName: r.jpName, coords: r.coords, subLabel: r.walk || r.tag || '대안' });
      });
    });
    return { mainPins, altPins };
  }, [day, stops]);

  const activePins = showAlt ? [...pins.mainPins, ...pins.altPins] : pins.mainPins;
  const hasChangedPin = pins.mainPins.some((p) => p.isSwapped || p.isCustomOption);

  return (
    <div className="rounded-2xl bg-white p-3.5 shadow-sm border border-slate-200/70 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Navigation className="w-4 h-4 text-emerald-600 shrink-0" />
          <h3 className="text-[14.5px] font-extrabold text-slate-900 truncate">Day {day} 히로시마 동선 지도</h3>
          {hasChangedPin && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10.5px] font-bold text-amber-800">
              <RotateCcw className="w-3 h-3" /> 변경됨
            </span>
          )}
        </div>
        {pins.altPins.length > 0 && (
          <button
            type="button"
            onClick={() => setShowAlt((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold border cursor-pointer ${
              showAlt ? 'bg-orange-600 text-white border-orange-600' : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {showAlt ? '대체맛집 숨기기' : `대체맛집 (${pins.altPins.length})`}
          </button>
        )}
      </div>
      <MapErrorBoundary><LeafletCanvas day={day} activePins={activePins} /></MapErrorBoundary>
    </div>
  );
}
