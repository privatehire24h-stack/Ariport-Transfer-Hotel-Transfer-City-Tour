import React, { useState, useEffect, useRef } from 'react';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
import {
  MapPin,
  Navigation,
  Loader2,
  X,
  Building2,
  Plane,
  Globe2,
  Mountain,
  LocateFixed,
  Search
} from 'lucide-react';
import { BARCELONA_COORDINATES, ALL_SERVICE_DESTINATIONS } from '../data/routes';

interface GooglePlacesAutocompleteProps {
  value: string;
  onChange: (address: string, coords?: { lat: number; lng: number }) => void;
  placeholder?: string;
  label: string;
  type: 'pickup' | 'dropoff';
  currentCoords?: { lat: number; lng: number };
}

interface PlaceSuggestion {
  placeId: string;
  primaryText: string;
  secondaryText: string;
  countryCode?: 'ES' | 'AD' | 'FR';
  category?: string;
  coords?: { lat: number; lng: number };
  rawPrediction?: any;
}

const GOOGLE_MAPS_API_KEY = String((import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '').trim();

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function getLocalMatches(query: string): PlaceSuggestion[] {
  const q = normalizeText(query.trim());
  const list = q
    ? ALL_SERVICE_DESTINATIONS.filter((c) => {
        const hay = normalizeText(`${c.shortName} ${c.name} ${c.category} ${c.country || ''}`);
        // Allow friendly country name searches
        const countryWord =
          c.country === 'AD' ? 'andorra' : c.country === 'FR' ? 'france french' : 'spain espana catalonia';
        return hay.includes(q) || countryWord.includes(q);
      })
    : [
        BARCELONA_COORDINATES.bcn_t1,
        BARCELONA_COORDINATES.mandarin_oriental,
        BARCELONA_COORDINATES.sagrada_familia,
        BARCELONA_COORDINATES.andorra_la_vella,
        BARCELONA_COORDINATES.pas_de_la_casa,
        BARCELONA_COORDINATES.madrid,
        BARCELONA_COORDINATES.valencia,
        BARCELONA_COORDINATES.perpignan,
        BARCELONA_COORDINATES.toulouse,
        BARCELONA_COORDINATES.nice,
        BARCELONA_COORDINATES.paris
      ];

  return list.slice(0, 8).map((m) => ({
    placeId: `local-${m.shortName}`,
    primaryText: m.shortName,
    secondaryText: m.name,
    countryCode: m.country,
    category: m.category,
    coords: { lat: m.lat, lng: m.lng }
  }));
}

function detectCountryCode(label: string, countryCodeRaw?: string): 'ES' | 'AD' | 'FR' | undefined {
  const raw = (countryCodeRaw || '').toUpperCase();
  if (raw === 'ES' || raw === 'AD' || raw === 'FR') return raw;
  const lower = normalizeText(label);
  if (lower.includes('andorra')) return 'AD';
  if (lower.includes('france')) return 'FR';
  if (lower.includes('spain') || lower.includes('espana')) return 'ES';
  return undefined;
}

export const GooglePlacesAutocomplete: React.FC<GooglePlacesAutocompleteProps> = ({
  value,
  onChange,
  placeholder,
  label,
  type,
  currentCoords
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>(() => getLocalMatches(''));
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const sessionTokenRef = useRef<any>(null);
  const placesClassesRef = useRef<{
    AutocompleteSessionToken?: any;
    AutocompleteSuggestion?: any;
  }>({});

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Initialize Google Maps Places Library
  useEffect(() => {
    let isMounted = true;

    async function initGooglePlaces() {
      if (!GOOGLE_MAPS_API_KEY) {
        return;
      }
      try {
        setOptions({
          key: GOOGLE_MAPS_API_KEY,
          v: 'weekly'
        });

        const placesLib = (await importLibrary('places')) as any;

        if (isMounted && placesLib) {
          const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
          placesClassesRef.current = {
            AutocompleteSessionToken,
            AutocompleteSuggestion
          };
          if (AutocompleteSessionToken) {
            sessionTokenRef.current = new AutocompleteSessionToken();
          }
        }
      } catch {
        // Fallback gracefully to live Nominatim + curated ES/AD/FR database
      }
    }

    initGooglePlaces();

    return () => {
      isMounted = false;
      if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchRemotePlaces = async (query: string) => {
    const localMatches = getLocalMatches(query);

    // 1. Try Google Places API (New) across Spain, Andorra & France
    try {
      const { AutocompleteSuggestion, AutocompleteSessionToken } = placesClassesRef.current;

      if (AutocompleteSuggestion) {
        if (!sessionTokenRef.current && AutocompleteSessionToken) {
          sessionTokenRef.current = new AutocompleteSessionToken();
        }

        const request = {
          input: query,
          sessionToken: sessionTokenRef.current,
          includedRegionCodes: ['es', 'ad', 'fr'],
          language: 'en'
        };

        const response = await AutocompleteSuggestion.fetchAutocompleteSuggestions(request);
        const fetchedSuggestions = response?.suggestions || [];

        if (fetchedSuggestions.length > 0) {
          const formatted: PlaceSuggestion[] = fetchedSuggestions.map((s: any) => {
            const pred = s.placePrediction;
            const primaryText = pred?.mainText?.text || pred?.text?.text || query;
            const secondaryText = pred?.secondaryText?.text || '';
            return {
              placeId: pred?.placeId || `${primaryText}-${secondaryText}`,
              primaryText,
              secondaryText,
              countryCode: detectCountryCode(`${primaryText} ${secondaryText}`),
              rawPrediction: pred
            };
          });
          setSuggestions(formatted);
          setIsLoading(false);
          return;
        }
      }
    } catch {
      // Proceed smoothly to live OpenStreetMap Nominatim geocoding for ES, AD & FR
    }

    // 2. Live OpenStreetMap Nominatim Geocoding restricted to Spain, Andorra & France
    try {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=es,ad,fr&limit=6&q=${encodeURIComponent(
        query
      )}`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Accept-Language': 'en'
        }
      });

      if (res.ok) {
        const data = (await res.json()) as any[];
        const remoteResults: PlaceSuggestion[] = data.map((item) => {
          const parts = String(item.display_name || '').split(',');
          const primaryText = item.name || parts[0]?.trim() || query;
          const secondaryText = parts.slice(1, 5).map((p) => p.trim()).filter(Boolean).join(', ');
          return {
            placeId: `osm-${item.place_id}`,
            primaryText,
            secondaryText: secondaryText || item.display_name,
            countryCode: detectCountryCode(item.display_name, item.address?.country_code),
            coords: {
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon)
            }
          };
        });

        // Merge local curated matches first, then deduplicated live Nominatim matches
        const seen = new Set(localMatches.map((m) => normalizeText(m.primaryText)));
        const merged = [...localMatches];
        for (const r of remoteResults) {
          const key = normalizeText(r.primaryText);
          if (!seen.has(key) && Number.isFinite(r.coords?.lat) && Number.isFinite(r.coords?.lng)) {
            seen.add(key);
            merged.push(r);
          }
        }

        setSuggestions(merged.slice(0, 8));
        setIsLoading(false);
        return;
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
    }

    // 3. Final instant fallback to local curated ES / AD / FR list
    setSuggestions(localMatches);
    setIsLoading(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    setHighlightedIndex(-1);

    // If user types an exact match from our database, immediately bind its coords!
    const exactMatch = ALL_SERVICE_DESTINATIONS.find(
      (d) =>
        normalizeText(d.shortName) === normalizeText(val.trim()) ||
        normalizeText(d.name) === normalizeText(val.trim())
    );
    if (exactMatch) {
      onChange(exactMatch.name, { lat: exactMatch.lat, lng: exactMatch.lng });
    } else {
      onChange(val);
    }

    if (debounceTimerRef.current) window.clearTimeout(debounceTimerRef.current);

    if (val.trim().length < 2) {
      setSuggestions(getLocalMatches(val));
      setIsOpen(true);
      setIsLoading(false);
      return;
    }

    // Show instant local matches while live geocoder resolves
    setSuggestions(getLocalMatches(val));
    setIsLoading(true);
    setIsOpen(true);

    debounceTimerRef.current = window.setTimeout(() => {
      searchRemotePlaces(val.trim());
    }, 260);
  };

  const handleSelectSuggestion = async (item: PlaceSuggestion) => {
    const fullText = item.coords
      ? item.secondaryText || item.primaryText
      : item.secondaryText
      ? `${item.primaryText}, ${item.secondaryText}`
      : item.primaryText;

    setInputValue(fullText);
    setIsOpen(false);
    setHighlightedIndex(-1);

    // Direct coordinates from curated ES/AD/FR hub or live Nominatim geocoding
    if (item.coords && Number.isFinite(item.coords.lat) && Number.isFinite(item.coords.lng)) {
      onChange(fullText, item.coords);
      return;
    }

    // Google Places API (New) coordinate lookup
    try {
      if (item.rawPrediction?.toPlace) {
        const place = item.rawPrediction.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location']
        });

        if (placesClassesRef.current.AutocompleteSessionToken) {
          sessionTokenRef.current = new placesClassesRef.current.AutocompleteSessionToken();
        }

        const lat = place.location?.lat();
        const lng = place.location?.lng();
        const address = place.formattedAddress || place.displayName || fullText;

        if (typeof lat === 'number' && typeof lng === 'number') {
          setInputValue(address);
          onChange(address, { lat, lng });
          return;
        }
      }
    } catch {
      // Try Nominatim single-result geocode as fallback for Google predictions
    }

    // Emergency geocode if Google fetchFields failed
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=es,ad,fr&limit=1&q=${encodeURIComponent(
          fullText
        )}`
      );
      if (res.ok) {
        const data = (await res.json()) as any[];
        if (data[0]) {
          onChange(fullText, {
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon)
          });
          return;
        }
      }
    } catch {
      // Leave text updated
    }

    onChange(fullText);
  };

  const handleLocatePickup = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    setIsOpen(false);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          if (res.ok) {
            const data = await res.json();
            const label = data.display_name || `GPS (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E)`;
            setInputValue(label);
            onChange(label, { lat: latitude, lng: longitude });
            setIsLocating(false);
            return;
          }
        } catch {
          // Use raw coordinates fallback
        }
        const label = `Current Location (${latitude.toFixed(4)}° N, ${longitude.toFixed(4)}° E)`;
        setInputValue(label);
        onChange(label, { lat: latitude, lng: longitude });
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault();
      handleSelectSuggestion(suggestions[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const handleClear = () => {
    setInputValue('');
    setSuggestions(getLocalMatches(''));
    setIsOpen(true);
    setHighlightedIndex(-1);
    onChange('');
  };

  const IconComponent = type === 'pickup' ? MapPin : Navigation;
  const iconColor = type === 'pickup' ? 'text-gold-400' : 'text-emerald-400';

  const getCountryBadge = (code?: 'ES' | 'AD' | 'FR') => {
    if (code === 'AD') return 'Andorra';
    if (code === 'FR') return 'France';
    if (code === 'ES') return 'Spain';
    return null;
  };

  return (
    <div ref={containerRef} className="relative space-y-1.5 w-full">
      {/* Label and coordinate readout */}
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 truncate">
          <IconComponent className={`w-3.5 h-3.5 ${iconColor} shrink-0`} />
          <span className="truncate">{label}</span>
        </label>
        {currentCoords && (
          <span className="text-[10px] text-slate-400 font-mono tabular-nums shrink-0">
            {currentCoords.lat.toFixed(3)}°, {currentCoords.lng.toFixed(3)}°
          </span>
        )}
      </div>

      {/* Input Field */}
      <div className="relative">
        <div className="absolute left-3.5 top-3.5 pointer-events-none flex items-center justify-center">
          {isLoading || isLocating ? (
            <Loader2 className="w-4 h-4 text-gold-400 animate-spin" />
          ) : (
            <Search className={`w-4 h-4 ${iconColor}`} />
          )}
        </div>

        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (inputValue.trim().length < 2) {
              setSuggestions(getLocalMatches(inputValue));
            }
            setIsOpen(true);
          }}
          placeholder={placeholder || 'Search any city, airport, or address in Spain, Andorra, or France...'}
          className={`w-full pl-10 ${
            type === 'pickup' ? 'pr-20' : 'pr-9'
          } py-3 bg-luxury-950 border border-luxury-700 hover:border-luxury-600 focus:border-gold-500 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none transition-colors`}
        />

        <div className="absolute right-2.5 top-2.5 flex items-center gap-1">
          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              className="text-slate-400 hover:text-white p-1 rounded transition-colors cursor-pointer"
              title="Clear address"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {type === 'pickup' && (
            <button
              type="button"
              onClick={handleLocatePickup}
              disabled={isLocating}
              className="text-gold-400 hover:text-luxury-950 hover:bg-gold-500 p-1.5 rounded-lg border border-gold-500/40 transition-colors cursor-pointer disabled:opacity-50"
              title="Use my GPS location"
            >
              <LocateFixed className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-luxury-900 border border-luxury-700 rounded-2xl shadow-2xl z-50 overflow-hidden divide-y divide-luxury-800">
          <div className="px-3.5 py-2 bg-luxury-950 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5 text-gold-400 font-medium">
              <Globe2 className="w-3.5 h-3.5" />
              <span>Spain · Andorra · France Search</span>
            </span>
            <span className="text-[10px] font-mono text-slate-500">Live Geocoding</span>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {suggestions.map((item, idx) => {
              const countryLabel = getCountryBadge(item.countryCode);
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={item.placeId || idx}
                  type="button"
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => handleSelectSuggestion(item)}
                  className={`w-full px-4 py-2.5 text-left transition-colors flex items-start gap-3 cursor-pointer ${
                    isHighlighted ? 'bg-luxury-800' : 'hover:bg-luxury-800/80'
                  }`}
                >
                  <div className="w-7 h-7 rounded-lg bg-luxury-950 border border-luxury-700 flex items-center justify-center shrink-0 mt-0.5">
                    {item.category === 'airport' ||
                    item.primaryText.toLowerCase().includes('airport') ? (
                      <Plane className="w-3.5 h-3.5 text-gold-400" />
                    ) : item.category === 'mountain' ? (
                      <Mountain className="w-3.5 h-3.5 text-sky-400" />
                    ) : item.category === 'hotel' ||
                      item.primaryText.toLowerCase().includes('hotel') ? (
                      <Building2 className="w-3.5 h-3.5 text-blue-400" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-gold-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white truncate">
                        {item.primaryText}
                      </span>
                      {countryLabel && (
                        <span className="text-[10px] font-mono text-gold-400 shrink-0">
                          {countryLabel}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 truncate mt-0.5">
                      {item.secondaryText}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
