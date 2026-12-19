"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LocationSource } from "@greenblock/shared";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { CheckCircle2, Crosshair, MapPin, Navigation, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { reverseGeocodeCoordinates } from "@/lib/issues-api";

export interface SelectedLocationValue {
  readonly latitude: number;
  readonly longitude: number;
  readonly accuracyMeters?: number;
  readonly locationSource: LocationSource;
  readonly formattedAddress?: string;
  readonly street?: string;
  readonly locality?: string;
  readonly neighborhood?: string;
  readonly city?: string;
  readonly subdistrict?: string;
  readonly district?: string;
  readonly state?: string;
  readonly country?: string;
  readonly postalCode?: string;
  readonly countryCode?: string;
  readonly geocodingProvider?: string;
  readonly wasManuallyAdjusted: boolean;
}

const FALLBACK_RASTER_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm-tiles",
      type: "raster",
      source: "osm",
    },
  ],
};

function getPrimaryMapStyle(): string | maplibregl.StyleSpecification {
  return process.env["NEXT_PUBLIC_MAP_STYLE_URL"] || FALLBACK_RASTER_STYLE;
}

function displayField(val?: string | null): string {
  return val && val.trim().length > 0 ? val : "Not available";
}

export function IssueLocationPicker({
  mode,
  value,
  confirmed = false,
  autoDetect = false,
  onChange,
  onConfirmChange,
}: {
  mode: "interactive" | "readonly";
  value: SelectedLocationValue | null;
  confirmed?: boolean;
  autoDetect?: boolean;
  onChange?: (next: SelectedLocationValue) => void;
  onConfirmChange?: (confirmed: boolean) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const usedFallbackStyleRef = useRef(false);
  const autoDetectedOnceRef = useRef(false);

  const [gpsLoading, setGpsLoading] = useState(false);
  const [geocodingLoading, setGeocodingLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);
  const [gpsPermissionDenied, setGpsPermissionDenied] = useState(false);
  const [hadInitialGps, setHadInitialGps] = useState(
    value?.locationSource === LocationSource.GPS ||
      value?.locationSource === LocationSource.GPS_CORRECTED,
  );

  const valueRef = useRef(value);
  const hadInitialGpsRef = useRef(hadInitialGps);

  useEffect(() => {
    valueRef.current = value;
    hadInitialGpsRef.current = hadInitialGps;
  }, [value, hadInitialGps]);

  const applyCoordinates = useCallback(
    async (
      latitude: number,
      longitude: number,
      source: LocationSource,
      wasManuallyAdjusted: boolean,
      accuracyMeters?: number,
    ) => {
      if (!onChange) return;

      const roundedLat = Number(latitude.toFixed(6));
      const roundedLng = Number(longitude.toFixed(6));

      onConfirmChange?.(false);
      onChange({
        ...(valueRef.current ?? {}),
        latitude: roundedLat,
        longitude: roundedLng,
        accuracyMeters,
        locationSource: source,
        wasManuallyAdjusted,
      });

      setGeocodingLoading(true);
      try {
        const geo = await reverseGeocodeCoordinates(roundedLat, roundedLng);
        onChange({
          latitude: roundedLat,
          longitude: roundedLng,
          accuracyMeters,
          locationSource: source,
          wasManuallyAdjusted,
          formattedAddress: geo.formattedAddress ?? valueRef.current?.formattedAddress,
          street: geo.street ?? undefined,
          locality: geo.locality ?? undefined,
          neighborhood: geo.neighborhood ?? undefined,
          city: geo.city ?? undefined,
          subdistrict: geo.subdistrict ?? undefined,
          district: geo.district ?? undefined,
          state: geo.state ?? undefined,
          country: geo.country ?? undefined,
          postalCode: geo.postalCode ?? undefined,
          countryCode: geo.countryCode ?? undefined,
          geocodingProvider: geo.provider,
        });
      } catch {
        // Coordinates remain valid even if reverse geocoding is unavailable.
      } finally {
        setGeocodingLoading(false);
      }
    },
    [onChange, onConfirmChange],
  );

  const detectLocation = useCallback(() => {
    setGpsMessage(null);
    setGpsPermissionDenied(false);

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsMessage(
        "Automatic GPS geolocation is unavailable in this browser. Click directly on the map below to place the location pin.",
      );
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsLoading(false);
        setHadInitialGps(true);
        const { latitude, longitude, accuracy } = position.coords;
        mapRef.current?.flyTo({ center: [longitude, latitude], zoom: 16, essential: true });
        void applyCoordinates(latitude, longitude, LocationSource.GPS, false, accuracy);
      },
      (error) => {
        setGpsLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsPermissionDenied(true);
          setGpsMessage(
            "Location access was denied. Enable location permission in your browser's site settings (lock/location icon in the address bar) and click Retry Location Detection, or click directly on the map to drop a pin manually.",
          );
        } else if (error.code === error.TIMEOUT) {
          setGpsMessage(
            "GPS signal timed out. Click Retry Location Detection or place the pin manually on the map.",
          );
        } else {
          setGpsMessage(
            "Could not detect your current GPS position. Click Retry Location Detection or click on the map to mark the location.",
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }, [applyCoordinates]);

  useEffect(() => {
    if (mode === "interactive" && autoDetect && !value && !autoDetectedOnceRef.current) {
      autoDetectedOnceRef.current = true;
      const timer = window.setTimeout(() => {
        detectLocation();
      }, 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [mode, autoDetect, value, detectLocation]);

  useEffect(() => {
    if (!containerRef.current) return;

    const initialCenter: [number, number] = value ? [value.longitude, value.latitude] : [0, 20];
    const initialZoom = value ? 15.5 : 1.5;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: getPrimaryMapStyle(),
      center: initialCenter,
      zoom: initialZoom,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    map.on("error", () => {
      if (!usedFallbackStyleRef.current) {
        usedFallbackStyleRef.current = true;
        map.setStyle(FALLBACK_RASTER_STYLE);
      }
    });

    if (mode === "interactive") {
      map.on("click", (event: maplibregl.MapMouseEvent) => {
        const nextSource = hadInitialGpsRef.current
          ? LocationSource.GPS_CORRECTED
          : LocationSource.MANUAL_PIN;
        void applyCoordinates(
          event.lngLat.lat,
          event.lngLat.lng,
          nextSource,
          true,
          valueRef.current?.accuracyMeters,
        );
      });
    }

    mapRef.current = map;

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // Initialize map once; marker and center updates are synchronized below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !value) return;

    if (!markerRef.current) {
      const marker = new maplibregl.Marker({
        color: "#1f6b24",
        draggable: mode === "interactive",
      })
        .setLngLat([value.longitude, value.latitude])
        .addTo(map);

      if (mode === "interactive") {
        marker.on("dragend", () => {
          const pos = marker.getLngLat();
          const nextSource = hadInitialGpsRef.current
            ? LocationSource.GPS_CORRECTED
            : LocationSource.MANUAL_PIN;
          void applyCoordinates(
            pos.lat,
            pos.lng,
            nextSource,
            true,
            valueRef.current?.accuracyMeters,
          );
        });
      }

      markerRef.current = marker;
      map.flyTo({ center: [value.longitude, value.latitude], zoom: 16, essential: true });
    } else {
      markerRef.current.setLngLat([value.longitude, value.latitude]);
    }
  }, [value, mode, applyCoordinates]);

  return (
    <div className="space-y-4">
      {mode === "interactive" ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs text-[var(--gb-ink-muted)]">
            Click anywhere on the map or drag the green pin to adjust manually.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={gpsLoading}
            onClick={detectLocation}
            className="ml-auto"
          >
            {value || gpsMessage ? (
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Crosshair className="h-4 w-4" aria-hidden="true" />
            )}
            {gpsLoading
              ? "Detecting Location..."
              : value || gpsMessage
                ? "Retry Location Detection"
                : "Detect My Location"}
          </Button>
        </div>
      ) : null}

      {gpsMessage ? (
        <div
          role="status"
          className="space-y-1 rounded-[var(--gb-radius-md)] border border-[var(--gb-warning-border)] bg-[var(--gb-warning-bg)] px-4 py-3 text-xs text-[var(--gb-warning-ink)]"
        >
          <p className="font-medium leading-relaxed">{gpsMessage}</p>
          {gpsPermissionDenied ? (
            <p className="text-[11px] opacity-90">
              Tip: On Chrome/Edge/Safari, open Site Settings from the address bar, set{" "}
              <strong>Location</strong> to <strong>Allow</strong>, and click Retry Location
              Detection.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="relative overflow-hidden rounded-[var(--gb-radius-lg)] border border-[var(--gb-border-strong)] bg-[var(--gb-surface-subtle)] shadow-[var(--gb-shadow-xs)]">
        <div
          ref={containerRef}
          data-testid="issue-location-map"
          className={
            mode === "interactive"
              ? "h-[360px] w-full sm:h-[430px] lg:h-[500px]"
              : "h-[260px] w-full sm:h-[300px]"
          }
        />
        {!value && mode === "interactive" ? (
          <div className="pointer-events-none absolute inset-x-4 bottom-4 rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-white/95 px-3.5 py-2.5 text-xs text-[var(--gb-ink)] shadow-sm">
            {gpsLoading
              ? "Requesting GPS coordinates from your device..."
              : "No location pin placed yet. Allow location detection or click on the map."}
          </div>
        ) : null}
      </div>

      {value ? (
        <div className="space-y-4 rounded-[var(--gb-radius-lg)] border border-[var(--gb-border)] bg-[var(--gb-surface-card)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--gb-primary)]" aria-hidden="true" />
              <span className="font-mono text-xs font-semibold text-[var(--gb-ink)]">
                {value.latitude.toFixed(6)}, {value.longitude.toFixed(6)}
              </span>
              {value.accuracyMeters ? (
                <span className="text-xs text-[var(--gb-ink-muted)]">
                  (±{Math.round(value.accuracyMeters)}m)
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={value.wasManuallyAdjusted ? "info" : "success"}>
                {value.locationSource === LocationSource.GPS
                  ? "Automatically Detected (GPS)"
                  : value.locationSource === LocationSource.GPS_CORRECTED
                    ? "Manually Adjusted (GPS + Pin)"
                    : "Manually Adjusted (Map Pin)"}
              </Badge>
              {geocodingLoading ? (
                <span className="text-xs text-[var(--gb-ink-muted)]">Looking up address...</span>
              ) : null}
            </div>
          </div>

          {mode === "interactive" ? (
            <dl className="grid grid-cols-2 gap-3 rounded-[var(--gb-radius-md)] border border-[var(--gb-border)] bg-[var(--gb-surface)] p-3.5 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-[11px] font-medium text-[var(--gb-ink-muted)]">
                  Village / Locality
                </dt>
                <dd className="mt-0.5 font-semibold text-[var(--gb-ink)]">
                  {displayField(value.locality ?? value.neighborhood)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[var(--gb-ink-muted)]">Town / City</dt>
                <dd className="mt-0.5 font-semibold text-[var(--gb-ink)]">
                  {displayField(value.city)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[var(--gb-ink-muted)]">
                  Mandal / Subdistrict / Taluk
                </dt>
                <dd className="mt-0.5 font-semibold text-[var(--gb-ink)]">
                  {displayField(value.subdistrict)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[var(--gb-ink-muted)]">District</dt>
                <dd className="mt-0.5 font-semibold text-[var(--gb-ink)]">
                  {displayField(value.district)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[var(--gb-ink-muted)]">State</dt>
                <dd className="mt-0.5 font-semibold text-[var(--gb-ink)]">
                  {displayField(value.state)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[var(--gb-ink-muted)]">Country</dt>
                <dd className="mt-0.5 font-semibold text-[var(--gb-ink)]">
                  {displayField(value.country ?? value.countryCode)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[var(--gb-ink-muted)]">PIN Code</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[var(--gb-ink)]">
                  {displayField(value.postalCode)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[var(--gb-ink-muted)]">Lat / Long</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[var(--gb-ink)]">
                  {value.latitude.toFixed(4)}, {value.longitude.toFixed(4)}
                </dd>
              </div>
            </dl>
          ) : null}

          {mode === "interactive" ? (
            <div className="space-y-1.5">
              <Label htmlFor="issue-address-input">Detected Address / Nearest Landmark</Label>
              <Input
                id="issue-address-input"
                value={value.formattedAddress ?? ""}
                placeholder="Adjust or add street / landmark note if helpful"
                onChange={(e) => {
                  onConfirmChange?.(false);
                  onChange?.({
                    ...value,
                    formattedAddress: e.target.value,
                  });
                }}
              />
            </div>
          ) : value.formattedAddress ? (
            <p className="text-sm text-[var(--gb-ink-secondary)]">{value.formattedAddress}</p>
          ) : null}

          {mode === "interactive" && onConfirmChange ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--gb-border)] pt-3">
              <p className="text-xs text-[var(--gb-ink-muted)]">
                Confirm the pin sits on the exact environmental issue location before submitting.
              </p>
              <Button
                type="button"
                variant={confirmed ? "accent" : "primary"}
                size="sm"
                onClick={() => onConfirmChange(!confirmed)}
              >
                {confirmed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Location Confirmed
                  </>
                ) : (
                  <>
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                    Confirm Location
                  </>
                )}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
