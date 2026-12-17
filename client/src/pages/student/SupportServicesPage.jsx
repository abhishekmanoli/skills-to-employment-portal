import { SelectMenu } from '@/components/ui/SelectMenu';
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Phone, Clock, LocateFixed, Loader2 } from 'lucide-react';
import { supportService } from '../../services/miscServices';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

const BELAGAVI = { lat: 15.8497, lng: 74.4977 };
const TYPE_COLORS = { 'skill centre': '#2E7D32', counselling: '#1565C0', 'employment exchange': '#EF6C00' };
const TYPE_LABEL = { 'skill centre': 'Skill centre', counselling: 'Counselling', 'employment exchange': 'Employment exchange' };

const pin = (color) =>
  L.divIcon({
    className: '',
    html: `<span style="display:block;width:16px;height:16px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

/** FR7 / US10 — nearby skill centres, counselling and employment exchanges on a Leaflet map. */
export const SupportServicesPage = () => {
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const [center, setCenter] = useState(BELAGAVI);
  const [radiusKm, setRadiusKm] = useState(10);
  const [type, setType] = useState('');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    const map = L.map(mapEl.current).setView([BELAGAVI.lat, BELAGAVI.lng], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => map.remove();
  }, []);

  useEffect(() => {
    setLoading(true);
    supportService
      .list({ lat: center.lat, lng: center.lng, radiusKm, type })
      .then((rows) => {
        setServices(rows);
        setErr('');
        const layer = layerRef.current;
        layer.clearLayers();
        L.circle([center.lat, center.lng], { radius: radiusKm * 1000, color: '#2E7D32', weight: 1, fillOpacity: 0.05 }).addTo(layer);
        L.circleMarker([center.lat, center.lng], { radius: 6, color: '#111', fillOpacity: 1 }).bindPopup('You are here').addTo(layer);
        rows.forEach((s) => {
          const [lng, lat] = s.geo.coordinates;
          L.marker([lat, lng], { icon: pin(TYPE_COLORS[s.type]) })
            .bindPopup(`<b>${s.name}</b><br/>${s.address || ''}, ${s.city || ''}<br/>${s.phone ? `📞 ${s.phone}` : ''}`)
            .addTo(layer);
        });
        mapRef.current.fitBounds(L.latLng(center.lat, center.lng).toBounds(radiusKm * 2000));
      })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [center, radiusKm, type]);

  const useMyLocation = () => {
    if (!navigator.geolocation) return setErr('Location is not available in this browser.');
    navigator.geolocation.getCurrentPosition(
      (p) => setCenter({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setErr('Could not get your location — showing Belagavi instead.')
    );
  };

  const focus = (s) => {
    const [lng, lat] = s.geo.coordinates;
    mapRef.current.setView([lat, lng], 15);
  };

  const select = 'text-sm rounded-lg border border-neutral-200 px-3 py-2 bg-white';

  return (
    <div className="space-y-5 pb-12">
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">Local Support Services</h2>
          <p className="text-xs sm:text-sm text-neutral-500">Skill centres, career counselling and employment exchanges near you.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SelectMenu className={select} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            {Object.entries(TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </SelectMenu>
          <SelectMenu className={select} value={radiusKm} onChange={(e) => setRadiusKm(Number(e.target.value))}>
            {[5, 10, 25, 50, 100].map((r) => <option key={r} value={r}>Within {r} km</option>)}
          </SelectMenu>
          <Button variant="secondary" size="sm" leftIcon={<LocateFixed className="w-3.5 h-3.5" />} onClick={useMyLocation}>Use my location</Button>
        </div>
      </div>

      {err && <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">{err}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div ref={mapEl} className="lg:col-span-3 h-[420px] lg:h-[560px] rounded-2xl border border-neutral-200 overflow-hidden z-0" />
        <div className="lg:col-span-2 space-y-2 max-h-[560px] overflow-y-auto">
          {loading ? (
            <div className="p-6 flex justify-center"><Loader2 className="w-4 h-4 animate-spin text-neutral-400" /></div>
          ) : services.length === 0 ? (
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 text-sm text-neutral-500">No services within {radiusKm} km. Try a larger distance.</div>
          ) : (
            services.map((s) => (
              <button key={s.id} onClick={() => focus(s)} className="w-full text-left bg-white rounded-2xl border border-neutral-200 p-3.5 hover:border-neutral-400 transition-colors space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-neutral-900">{s.name}</h3>
                  {s.distanceKm !== undefined && <span className="text-[11px] text-neutral-500 flex-shrink-0">{s.distanceKm} km</span>}
                </div>
                <Badge variant="outline"><span style={{ color: TYPE_COLORS[s.type] }}>●</span>&nbsp;{TYPE_LABEL[s.type]}</Badge>
                <p className="text-xs text-neutral-600 flex items-center gap-1"><MapPin className="w-3 h-3" /> {s.address}, {s.city}</p>
                <div className="flex flex-wrap gap-3 text-xs text-neutral-600">
                  {s.phone && <a href={`tel:${s.phone}`} className="inline-flex items-center gap-1 hover:underline" onClick={(e) => e.stopPropagation()}><Phone className="w-3 h-3" /> {s.phone}</a>}
                  {s.hours && <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {s.hours}</span>}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
