import React, { useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { ArrowRight, Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { BRAND, COVERAGE_AREAS, type CoverageArea } from '../data/wkData.ts';

interface MapsConfigResponse {
  configured: boolean;
  apiKey: string | null;
  mapId?: string;
  center?: { lat: number; lng: number };
  zoom?: number;
}

interface CoverageMapProps {
  selectedArea: CoverageArea | null;
  onSelectArea: (area: CoverageArea) => void;
  onBookPostcode: (postcode: string) => void;
  quotaExceeded?: boolean;
}

export const CoverageMap: React.FC<CoverageMapProps> = ({
  selectedArea,
  onSelectArea,
  onBookPostcode,
  quotaExceeded = false,
}) => {
  const [config, setConfig] = useState<MapsConfigResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [mapCenter, setMapCenter] = useState({ lat: 51.8787, lng: -0.42 });

  useEffect(() => {
    let active = true;
    async function loadConfig() {
      try {
        const res = await fetch('/api/maps-config');
        if (res.ok) {
          const data: MapsConfigResponse = await res.json();
          if (active) {
            const fallbackEnvKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
            const resolvedKey = data.apiKey || fallbackEnvKey || null;
            setConfig({
              ...data,
              configured: Boolean(resolvedKey),
              apiKey: resolvedKey,
            });
          }
        } else if (active) {
          const fallbackEnvKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
          setConfig({
            configured: Boolean(fallbackEnvKey),
            apiKey: fallbackEnvKey || null,
            mapId: 'DEMO_MAP_ID',
          });
        }
      } catch {
        if (active) {
          const fallbackEnvKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
          setConfig({
            configured: Boolean(fallbackEnvKey),
            apiKey: fallbackEnvKey || null,
            mapId: 'DEMO_MAP_ID',
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadConfig();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (selectedArea) {
      setMapCenter({ lat: selectedArea.lat, lng: selectedArea.lng });
    }
  }, [selectedArea]);

  if (loading) {
    return (
      <div className="h-[440px] lg:h-[520px] w-full rounded-xl bg-[#11141B] border border-slate-200 flex items-center justify-center">
        <p className="text-sm text-slate-300">Loading Luton &amp; Bedfordshire coverage map…</p>
      </div>
    );
  }

  // Graceful fallback card when GOOGLE_MAPS_API_KEY is not configured or quota reached
  if (!config?.configured || !config.apiKey || quotaExceeded) {
    const activeTown = selectedArea || COVERAGE_AREAS[0];
    return (
      <div className="rounded-xl bg-[#090B0F] text-white border border-slate-800 p-6 sm:p-8 min-h-[440px] flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <Navigation className="h-5 w-5 text-[#DC2626]" />
              <h3 className="text-lg font-bold text-white">
                Luton &amp; Bedfordshire Rapid Response Corridor
              </h3>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              Base: 51.8787° N, 0.4200° W (LU1)
            </span>
          </div>

          <p className="mt-4 text-sm text-slate-300 leading-relaxed">
            Our engineers operate daily from our central Luton dispatch hub covering a 20-mile
            corridor across Bedfordshire, Hertfordshire, and Milton Keynes. Select any town below
            to check typical emergency response times and pre-fill your booking postcode.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {COVERAGE_AREAS.map((area) => {
              const isSelected = activeTown.id === area.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => onSelectArea(area)}
                  className={`text-left rounded-lg border p-3.5 transition-colors ${
                    isSelected
                      ? 'bg-[#DC2626]/15 border-[#DC2626] text-white'
                      : 'bg-[#11141B] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white truncate">{area.name}</span>
                    <span className="font-mono text-xs text-[#FACC15] shrink-0">
                      {area.postcodes}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#DC2626] shrink-0" />
                    <span>Typical ETA: {area.typicalResponse}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm">
            <span className="text-slate-400">Selected area: </span>
            <strong className="text-white">
              {activeTown.name} ({activeTown.postcodes})
            </strong>
            <span className="text-slate-400"> · Typical arrival {activeTown.typicalResponse}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onBookPostcode(activeTown.postcodes.split(',')[0].trim())}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] transition-colors"
            >
              Book in {activeTown.postcodes.split(',')[0].trim()}
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={BRAND.phoneHref}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5 transition-colors tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#DC2626]" />
              {BRAND.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
      <div className="h-[440px] lg:h-[520px] w-full relative">
        <APIProvider apiKey={config.apiKey} language="en-GB" region="GB">
          <GoogleMap
            defaultCenter={{ lat: 51.89, lng: -0.46 }}
            center={mapCenter}
            onCenterChanged={(ev) => {
              if (ev.detail.center) {
                setMapCenter(ev.detail.center);
              }
            }}
            defaultZoom={10.5}
            mapId={config.mapId || 'DEMO_MAP_ID'}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            gestureHandling="cooperative"
            className="h-full w-full"
          >
            {COVERAGE_AREAS.map((area) => {
              const isSelected = selectedArea?.id === area.id;
              return (
                <AdvancedMarker
                  key={area.id}
                  position={{ lat: area.lat, lng: area.lng }}
                  title={`${area.name} (${area.postcodes})`}
                  onClick={() => onSelectArea(area)}
                >
                  <Pin
                    background={area.highlight || isSelected ? '#DC2626' : '#090B0F'}
                    borderColor="#FFFFFF"
                    glyphColor={area.highlight ? '#FFFFFF' : '#FACC15'}
                  />
                </AdvancedMarker>
              );
            })}

            {selectedArea && (
              <InfoWindow
                position={{ lat: selectedArea.lat, lng: selectedArea.lng }}
                onCloseClick={() => onSelectArea(COVERAGE_AREAS[0])}
              >
                <div className="p-1.5 max-w-[240px] text-slate-900">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[#DC2626]">
                    <MapPin className="h-3.5 w-3.5" />
                    {selectedArea.postcodes}
                  </div>
                  <h4 className="mt-1 text-sm font-bold text-slate-950">{selectedArea.name}</h4>
                  <p className="mt-1 text-xs text-slate-600 tabular-nums">
                    Typical emergency arrival: {selectedArea.typicalResponse}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onBookPostcode(selectedArea.postcodes.split(',')[0].trim())
                    }
                    className="mt-2.5 w-full rounded bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B91C1C] transition-colors"
                  >
                    Book Engineer in {selectedArea.postcodes.split(',')[0].trim()}
                  </button>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
};
