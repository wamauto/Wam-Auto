import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search, AlertCircle, ChevronDown } from 'lucide-react';
import {
  BOXTAL_PARCEL_MAP_SCRIPT_URL,
  RELAY_NETWORK_CODE,
  SelectedRelayPoint,
} from '../../data/shippingConfig';

interface BoxtalParcelPointInstance {
  searchParcelPoints: (
    address: { country: string; zipCode?: string; city?: string },
    callback: (parcelPoint: unknown) => void
  ) => void;
  onSearchParcelPointsResponse?: (callback: (res: unknown) => void) => void;
  clearParcelPoints?: () => void;
}

interface BoxtalParcelPointGlobal {
  BoxtalParcelPointMap: new (options: {
    domToLoadMap: string;
    accessToken: string;
    config: {
      locale: string;
      parcelPointNetworks: Array<{ code: string }>;
      options?: {
        primaryColor?: string;
        autoSelectNearestParcelPoint?: boolean;
      };
    };
    onMapLoaded?: () => void;
  }) => BoxtalParcelPointInstance;
}

declare global {
  interface Window {
    BoxtalParcelPointMap?: BoxtalParcelPointGlobal;
  }
}

let boxtalScriptPromise: Promise<void> | null = null;

function loadBoxtalMapScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Browser window unavailable'));
  }
  if (window.BoxtalParcelPointMap?.BoxtalParcelPointMap) {
    return Promise.resolve();
  }
  if (boxtalScriptPromise) {
    return boxtalScriptPromise;
  }

  boxtalScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${BOXTAL_PARCEL_MAP_SCRIPT_URL}"]`
    );
    if (existing) {
      if (window.BoxtalParcelPointMap?.BoxtalParcelPointMap) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          boxtalScriptPromise = null;
          reject(new Error('Boxtal script failed'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = BOXTAL_PARCEL_MAP_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (window.BoxtalParcelPointMap?.BoxtalParcelPointMap) {
        resolve();
      } else {
        boxtalScriptPromise = null;
        reject(new Error('BoxtalParcelPointMap unavailable after load'));
      }
    };
    script.onerror = () => {
      boxtalScriptPromise = null;
      reject(new Error('Failed to load Boxtal map script'));
    };
    document.head.appendChild(script);
  });

  return boxtalScriptPromise;
}

function parseZipAndCity(raw: string): { zipCode: string; city: string } {
  const trimmed = raw.trim();
  const zipMatch = trimmed.match(/\b(\d{5})\b/);
  const zipCode = zipMatch ? zipMatch[1] : '';
  const city = trimmed
    .replace(/\b\d{5}\b/g, ' ')
    .replace(/[,;]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return { zipCode, city };
}

function extractRelayPointFromBoxtal(raw: unknown): SelectedRelayPoint | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const point =
    record.parcelPoint && typeof record.parcelPoint === 'object'
      ? (record.parcelPoint as Record<string, unknown>)
      : record;
  const loc =
    point.location && typeof point.location === 'object'
      ? (point.location as Record<string, unknown>)
      : point.address && typeof point.address === 'object'
        ? (point.address as Record<string, unknown>)
        : point;

  const code = String(point.code ?? point.id ?? '').trim().slice(0, 200);
  const name = String(point.name ?? point.label ?? '').trim().slice(0, 200);
  const address = String(
    loc.street ?? point.street ?? (typeof point.address === 'string' ? point.address : '') ?? ''
  )
    .trim()
    .slice(0, 200);
  const zipCode = String(loc.zipCode ?? point.zipCode ?? point.postalCode ?? '')
    .trim()
    .slice(0, 200);
  const city = String(loc.city ?? point.city ?? '').trim().slice(0, 200);

  if (!code && !name && !address) return null;

  return { code, name, address, zipCode, city };
}

interface BoxtalRelayPickerProps {
  customerCity: string;
  selectedRelayPoint: SelectedRelayPoint | null;
  onSelectRelayPoint: (point: SelectedRelayPoint | null) => void;
  onAutoFillCustomerCity?: (cityLabel: string) => void;
}

export const BoxtalRelayPicker: React.FC<BoxtalRelayPickerProps> = ({
  customerCity,
  selectedRelayPoint,
  onSelectRelayPoint,
  onAutoFillCustomerCity,
}) => {
  const [mode, setMode] = useState<'loading' | 'map' | 'fallback'>('loading');
  const [accessToken, setAccessToken] = useState<string>('');
  const [mapReady, setMapReady] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showManualHint, setShowManualHint] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchQuery, setSearchQuery] = useState(customerCity);
  const [hasEditedQuery, setHasEditedQuery] = useState(false);
  const [manualText, setManualText] = useState('');

  const boxtalInstanceRef = useRef<BoxtalParcelPointInstance | null>(null);
  const boxtalTokenRef = useRef<string>('');
  const boxtalContainerRef = useRef<HTMLElement | null>(null);
  const chosenRelayBannerRef = useRef<HTMLDivElement | null>(null);
  const mapWrapperRef = useRef<HTMLDivElement | null>(null);

  const mapReadyRef = useRef(false);
  const isMountedRef = useRef(true);
  const markMapReadyRef = useRef<() => void>(() => {});
  const pendingSearchRef = useRef<{ zipCode: string; city: string; raw: string } | null>(null);
  const pendingSearchTimerRef = useRef<number | null>(null);
  const iframeLoadTimerRef = useRef<number | null>(null);
  const iframeLoadedRef = useRef(false);
  const manualHintTimerRef = useRef<number | null>(null);
  const attachedIframesRef = useRef<WeakSet<HTMLIFrameElement>>(new WeakSet());

  const hasCompletedFirstSearchRef = useRef(false);
  const hasDispatchedSearchRef = useRef(false);
  const lastSearchKeyRef = useRef('');
  const userClickedForCityRef = useRef(false);
  const awaitingAutoSelectRef = useRef(false);
  const searchInFlightRef = useRef(false);
  const searchStartedAtRef = useRef(0);
  const lastSearchResponseAtRef = useRef(0);
  const searchCycleHasCallbackRef = useRef(false);

  const onSelectRef = useRef(onSelectRelayPoint);
  const onAutoFillCityRef = useRef(onAutoFillCustomerCity);
  const customerCityRef = useRef(customerCity);
  const searchQueryRef = useRef(searchQuery);
  const selectedRelayPointRef = useRef(selectedRelayPoint);

  onSelectRef.current = onSelectRelayPoint;
  onAutoFillCityRef.current = onAutoFillCustomerCity;
  customerCityRef.current = customerCity;
  searchQueryRef.current = searchQuery;
  selectedRelayPointRef.current = selectedRelayPoint;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Sync search field with customer form city until manually edited
  useEffect(() => {
    if (!hasEditedQuery) {
      setSearchQuery(customerCity);
    }
  }, [customerCity, hasEditedQuery]);

  // Check Boxtal availability & load script + map token lazily
  useEffect(() => {
    let cancelled = false;

    const initAvailabilityAndToken = async () => {
      try {
        const statusRes = await fetch('/api/boxtal/status');
        const statusData = statusRes.ok ? await statusRes.json().catch(() => null) : null;
        if (cancelled) return;

        if (!statusData?.enabled) {
          setMode('fallback');
          return;
        }

        const [, tokenRes] = await Promise.all([
          loadBoxtalMapScript(),
          fetch('/api/boxtal/map-token', { cache: 'no-store' }),
        ]);

        if (cancelled) return;

        if (!tokenRes.ok) {
          setMode('fallback');
          return;
        }

        const tokenData = await tokenRes.json().catch(() => null);
        if (!tokenData?.enabled || typeof tokenData?.accessToken !== 'string' || !tokenData.accessToken) {
          setMode('fallback');
          return;
        }

        if (!cancelled) {
          setAccessToken(tokenData.accessToken);
          setMode('map');
        }
      } catch {
        if (!cancelled) {
          setMode('fallback');
        }
      }
    };

    initAvailabilityAndToken();

    return () => {
      cancelled = true;
    };
  }, []);

  const triggerBoxtalSearch = (instance: BoxtalParcelPointInstance, queryText: string) => {
    const { zipCode, city } = parseZipAndCity(queryText);
    if (!zipCode && !city) {
      setSearchError('Saisissez un code postal ou une ville pour rechercher un Point Relais.');
      return;
    }

    const queryKey = `${zipCode}|${city.toLowerCase()}`;
    const isFirstSearch = !hasCompletedFirstSearchRef.current;
    const isDifferentCity = hasCompletedFirstSearchRef.current && queryKey !== lastSearchKeyRef.current;

    if (isFirstSearch) {
      hasCompletedFirstSearchRef.current = true;
      lastSearchKeyRef.current = queryKey;
      if (selectedRelayPointRef.current) {
        userClickedForCityRef.current = true;
        awaitingAutoSelectRef.current = false;
      } else {
        userClickedForCityRef.current = false;
        awaitingAutoSelectRef.current = true;
      }
    } else if (isDifferentCity) {
      lastSearchKeyRef.current = queryKey;
      userClickedForCityRef.current = false;
      awaitingAutoSelectRef.current = true;
    } else {
      awaitingAutoSelectRef.current = !userClickedForCityRef.current && !selectedRelayPointRef.current;
    }

    hasDispatchedSearchRef.current = true;
    searchInFlightRef.current = true;
    searchStartedAtRef.current = Date.now();
    searchCycleHasCallbackRef.current = false;

    setSearchError('');
    setIsSearching(true);
    instance.searchParcelPoints(
      {
        country: 'FR',
        ...(zipCode ? { zipCode } : {}),
        ...(city ? { city } : {}),
      },
      (rawPoint) => {
        setIsSearching(false);
        const parsed = extractRelayPointFromBoxtal(rawPoint);
        if (!parsed) return;

        const now = Date.now();
        const withinResponseWindow =
          (searchInFlightRef.current && now - searchStartedAtRef.current < 4000) ||
          (lastSearchResponseAtRef.current > 0 && now - lastSearchResponseAtRef.current < 600);
        const isAutoSelectCandidate = !searchCycleHasCallbackRef.current && withinResponseWindow;
        searchCycleHasCallbackRef.current = true;

        if (isAutoSelectCandidate) {
          if (!awaitingAutoSelectRef.current) {
            return;
          }
          awaitingAutoSelectRef.current = false;
        } else {
          userClickedForCityRef.current = true;
          awaitingAutoSelectRef.current = false;
        }

        onSelectRef.current(parsed);
        if (!customerCityRef.current.trim()) {
          const label = [parsed.zipCode, parsed.city].filter(Boolean).join(' ').trim();
          if (label) {
            onAutoFillCityRef.current?.(label);
          }
        }

        if (!isAutoSelectCandidate && typeof window !== 'undefined' && window.innerWidth < 768) {
          window.requestAnimationFrame(() => {
            chosenRelayBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          });
        }
      }
    );
  };

  // Mount Boxtal Parcel Point Map widget once per #wam-parcel-map container in map mode
  useEffect(() => {
    if (mode !== 'map' || !accessToken) {
      return;
    }

    const containerEl = document.getElementById('wam-parcel-map');
    const BoxtalCtor = window.BoxtalParcelPointMap?.BoxtalParcelPointMap;
    if (!BoxtalCtor) {
      setMode('fallback');
      return;
    }
    if (!containerEl) {
      return;
    }

    markMapReadyRef.current = () => {
      if (!isMountedRef.current) return;
      if (iframeLoadTimerRef.current !== null) {
        window.clearTimeout(iframeLoadTimerRef.current);
        iframeLoadTimerRef.current = null;
      }
      if (manualHintTimerRef.current !== null) {
        window.clearTimeout(manualHintTimerRef.current);
        manualHintTimerRef.current = null;
      }
      setShowManualHint(false);

      if (!mapReadyRef.current) {
        mapReadyRef.current = true;
        setMapReady(true);
      }

      const activeInstance = boxtalInstanceRef.current;
      if (!activeInstance) return;

      if (pendingSearchTimerRef.current !== null) {
        window.clearTimeout(pendingSearchTimerRef.current);
        pendingSearchTimerRef.current = null;
      }

      const pending = pendingSearchRef.current;
      if (pending) {
        pendingSearchRef.current = null;
        triggerBoxtalSearch(activeInstance, pending.raw);
      } else if (!hasDispatchedSearchRef.current && searchQueryRef.current.trim().length >= 2) {
        triggerBoxtalSearch(activeInstance, searchQueryRef.current);
      }
    };

    const scheduleReadyAfterIframeLoad = () => {
      if (!isMountedRef.current || mapReadyRef.current) return;
      if (iframeLoadTimerRef.current !== null) {
        window.clearTimeout(iframeLoadTimerRef.current);
      }
      iframeLoadTimerRef.current = window.setTimeout(() => {
        iframeLoadTimerRef.current = null;
        markMapReadyRef.current();
      }, 1200);
    };

    const attachIframeLoadListener = (iframeEl: HTMLIFrameElement | null) => {
      if (!iframeEl || attachedIframesRef.current.has(iframeEl)) return;
      attachedIframesRef.current.add(iframeEl);

      iframeEl.addEventListener(
        'load',
        () => {
          iframeLoadedRef.current = true;
          scheduleReadyAfterIframeLoad();
        },
        { once: true }
      );
    };

    // Observe #wam-parcel-map so load listener attaches as soon as Boxtal SDK adds the iframe
    const observer = new MutationObserver(() => {
      const iframeEl = containerEl.querySelector('iframe');
      if (iframeEl) {
        attachIframeLoadListener(iframeEl);
      }
    });
    observer.observe(containerEl, { childList: true, subtree: true });

    // Start 20s manual-fallback hint timer if map is not ready yet
    if (!mapReadyRef.current && manualHintTimerRef.current === null) {
      manualHintTimerRef.current = window.setTimeout(() => {
        manualHintTimerRef.current = null;
        if (isMountedRef.current && !mapReadyRef.current) {
          setShowManualHint(true);
        }
      }, 20000);
    }

    const existingIframe = containerEl.querySelector('iframe');
    const hasActiveInstanceForToken =
      Boolean(boxtalInstanceRef.current) &&
      boxtalTokenRef.current === accessToken &&
      boxtalContainerRef.current === containerEl &&
      containerEl.isConnected &&
      Boolean(existingIframe);

    if (hasActiveInstanceForToken) {
      // Reuse existing instance (StrictMode double-mount or parent re-render) without wiping container
      attachIframeLoadListener(existingIframe);
      if (iframeLoadedRef.current && !mapReadyRef.current && iframeLoadTimerRef.current === null) {
        scheduleReadyAfterIframeLoad();
      }
    } else {
      mapReadyRef.current = false;
      iframeLoadedRef.current = false;
      hasDispatchedSearchRef.current = false;
      searchInFlightRef.current = false;
      setMapReady(false);
      setShowManualHint(false);
      containerEl.innerHTML = '';

      try {
        const instance = new BoxtalCtor({
          domToLoadMap: '#wam-parcel-map',
          accessToken,
          config: {
            locale: 'fr',
            parcelPointNetworks: [{ code: RELAY_NETWORK_CODE }],
            options: {
              primaryColor: '#fbbf24',
              autoSelectNearestParcelPoint: true,
            },
          },
          onMapLoaded: () => {
            markMapReadyRef.current();
          },
        });

        if (typeof instance.onSearchParcelPointsResponse === 'function') {
          instance.onSearchParcelPointsResponse(() => {
            searchInFlightRef.current = false;
            lastSearchResponseAtRef.current = Date.now();
            if (isMountedRef.current) {
              setIsSearching(false);
            }
          });
        }

        boxtalInstanceRef.current = instance;
        boxtalTokenRef.current = accessToken;
        boxtalContainerRef.current = containerEl;

        const createdIframe = containerEl.querySelector('iframe');
        if (createdIframe) {
          attachIframeLoadListener(createdIframe);
        }
      } catch {
        setMode('fallback');
      }
    }

    return () => {
      observer.disconnect();
      if (iframeLoadTimerRef.current !== null) {
        window.clearTimeout(iframeLoadTimerRef.current);
        iframeLoadTimerRef.current = null;
      }
      if (manualHintTimerRef.current !== null) {
        window.clearTimeout(manualHintTimerRef.current);
        manualHintTimerRef.current = null;
      }
      if (pendingSearchTimerRef.current !== null) {
        window.clearTimeout(pendingSearchTimerRef.current);
        pendingSearchTimerRef.current = null;
      }
      queueMicrotask(() => {
        if (!containerEl.isConnected && boxtalContainerRef.current === containerEl) {
          boxtalInstanceRef.current = null;
          boxtalTokenRef.current = '';
          boxtalContainerRef.current = null;
          mapReadyRef.current = false;
          iframeLoadedRef.current = false;
          hasDispatchedSearchRef.current = false;
          hasCompletedFirstSearchRef.current = false;
        }
      });
    };
  }, [mode, accessToken]);

  const handleSearchClick = () => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchError('Indiquez au moins un code postal ou une ville (ex : 59000 Lille).');
      return;
    }
    setSearchError('');

    const instance = boxtalInstanceRef.current;
    if (instance && mapReadyRef.current) {
      if (pendingSearchTimerRef.current !== null) {
        window.clearTimeout(pendingSearchTimerRef.current);
        pendingSearchTimerRef.current = null;
      }
      pendingSearchRef.current = null;
      triggerBoxtalSearch(instance, trimmed);
      return;
    }

    // Queue pending search until map is ready, with a 3s force-dispatch fallback
    pendingSearchRef.current = { ...parseZipAndCity(trimmed), raw: trimmed };
    setIsSearching(true);

    if (pendingSearchTimerRef.current !== null) {
      window.clearTimeout(pendingSearchTimerRef.current);
    }
    pendingSearchTimerRef.current = window.setTimeout(() => {
      pendingSearchTimerRef.current = null;
      const queued = pendingSearchRef.current;
      const currentInstance = boxtalInstanceRef.current;
      if (queued && currentInstance) {
        pendingSearchRef.current = null;
        triggerBoxtalSearch(currentInstance, queued.raw);
      }
    }, 3000);
  };

  const handleFocusMap = () => {
    mapWrapperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (mode === 'loading') {
    return (
      <div className="p-4 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center gap-3 text-xs text-neutral-300">
        <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
        <span>Chargement de la carte des Points Relais Mondial Relay…</span>
      </div>
    );
  }

  if (mode === 'fallback') {
    return (
      <div className="p-3.5 rounded-2xl bg-neutral-900 border border-amber-400/35 space-y-2">
        <label
          htmlFor="wam-manual-relay-input"
          className="text-xs font-bold text-white flex items-center gap-1.5"
        >
          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            Point Relais souhaité (adresse ou code) <span className="text-amber-400">*</span>
          </span>
        </label>
        <input
          id="wam-manual-relay-input"
          type="text"
          maxLength={200}
          placeholder="Ex : Relais Tabac du Centre, 59100 Roubaix ou code Mondial Relay"
          value={manualText}
          onChange={(e) => {
            const val = e.target.value;
            setManualText(val);
            const trimmed = val.trim().slice(0, 200);
            if (!trimmed) {
              onSelectRelayPoint(null);
            } else {
              onSelectRelayPoint({
                code: '',
                name: trimmed,
                address: '',
                zipCode: '',
                city: '',
              });
            }
          }}
          className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
        />
        <p className="text-[11px] text-neutral-400 leading-snug">
          Indiquez le nom, l’adresse ou le code de votre Point Relais Mondial Relay préféré.
        </p>
      </div>
    );
  }

  const chosenLocationLine = selectedRelayPoint
    ? [
        selectedRelayPoint.address,
        [selectedRelayPoint.zipCode, selectedRelayPoint.city].filter(Boolean).join(' '),
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  return (
    <div className="space-y-3 overflow-x-hidden">
      {selectedRelayPoint && (
        <div
          ref={chosenRelayBannerRef}
          className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/45 space-y-2"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <span className="text-xs font-bold text-emerald-300 block leading-snug">
                📍 Point Relais choisi : {selectedRelayPoint.name || selectedRelayPoint.code}
              </span>
              <p className="text-[11px] text-neutral-200 leading-relaxed break-words">
                {selectedRelayPoint.code && (
                  <span className="inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-700 text-amber-300 mr-1.5">
                    {selectedRelayPoint.code}
                  </span>
                )}
                {chosenLocationLine}
              </p>
            </div>
            <button
              type="button"
              onClick={handleFocusMap}
              className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] font-bold text-amber-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <ChevronDown className="w-3 h-3" />
              <span>Choisir un autre relais</span>
            </button>
          </div>
        </div>
      )}

      <div className="p-3.5 rounded-2xl bg-neutral-900 border border-amber-400/35 space-y-3 overflow-x-hidden">
        <div className="space-y-1">
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              Choisissez votre Point Relais Mondial Relay <span className="text-amber-400">*</span>
            </span>
          </span>
          <p className="text-[11px] text-neutral-400 leading-snug">
            Recherchez votre code postal ou votre ville puis sélectionnez un relais sur la carte.
          </p>
        </div>

        {/* Search bar (Postal code + city) */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            aria-label="Code postal et ville pour rechercher un Point Relais"
            placeholder="Code postal + ville (ex : 59100 Roubaix)"
            value={searchQuery}
            onChange={(e) => {
              setHasEditedQuery(true);
              setSearchQuery(e.target.value);
              if (searchError) setSearchError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearchClick();
              }
            }}
            className="flex-1 min-w-0 bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={handleSearchClick}
            disabled={isSearching}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-neutral-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap"
          >
            {isSearching ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
            <span>Rechercher les Points Relais</span>
          </button>
        </div>

        {searchError && (
          <p className="text-[11px] text-red-300 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{searchError}</span>
          </p>
        )}

        {/* Map container: full width, 460px mobile / 420px desktop, rounded corners, no horizontal overflow */}
        <div
          ref={mapWrapperRef}
          className="relative w-full overflow-hidden rounded-xl border border-neutral-700 bg-neutral-950"
        >
          {!mapReady && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-neutral-950/90 text-xs text-neutral-300 pointer-events-none">
              <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
              <span>Initialisation de la carte…</span>
            </div>
          )}
          <div
            id="wam-parcel-map"
            className="w-full h-[460px] md:h-[420px] rounded-xl overflow-hidden"
          />
        </div>

        {showManualHint && (
          <div className="text-center pt-0.5">
            <button
              type="button"
              onClick={() => setMode('fallback')}
              className="text-[11px] text-neutral-400 hover:text-amber-300 underline transition-colors cursor-pointer"
            >
              La carte ne s&apos;affiche pas ? Saisir mon Point Relais à la main
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
