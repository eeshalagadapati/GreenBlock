"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ISSUE_STATUS_META, IssueStatus, type IssueSummaryDto } from "@greenblock/shared";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ArrowRight } from "lucide-react";
import { IssueStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const STATUS_PIN_COLORS: Record<IssueStatus, string> = {
  [IssueStatus.REPORTED]: "#5a605d",
  [IssueStatus.ACKNOWLEDGED]: "#174f7d",
  [IssueStatus.IN_PROGRESS]: "#a16207",
  [IssueStatus.RESOLUTION_SUBMITTED]: "#6d28d9",
  [IssueStatus.RESOLVED]: "#1f6b24",
  [IssueStatus.CLOSED]: "#2c332e",
};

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
  layers: [{ id: "osm-tiles", type: "raster", source: "osm" }],
};

export function ReviewerIssuesMap({ issues }: { issues: readonly IssueSummaryDto[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const usedFallbackRef = useRef(false);
  const [selected, setSelected] = useState<IssueSummaryDto | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const style = process.env["NEXT_PUBLIC_MAP_STYLE_URL"] || FALLBACK_RASTER_STYLE;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style,
      center: [0, 20],
      zoom: 1.5,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.on("error", () => {
      if (!usedFallbackRef.current) {
        usedFallbackRef.current = true;
        map.setStyle(FALLBACK_RASTER_STYLE);
      }
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const mappable = issues.filter((issue) => issue.location !== null);
    if (mappable.length === 0) {
      return;
    }

    const bounds = new maplibregl.LngLatBounds();

    for (const issue of mappable) {
      if (!issue.location) continue;
      const { latitude, longitude } = issue.location;

      const marker = new maplibregl.Marker({
        color: STATUS_PIN_COLORS[issue.status] ?? "#1f6b24",
      })
        .setLngLat([longitude, latitude])
        .addTo(map);

      marker.getElement().style.cursor = "pointer";
      marker
        .getElement()
        .setAttribute(
          "aria-label",
          `${issue.complaintCode} - ${ISSUE_STATUS_META[issue.status].label}`,
        );
      marker.getElement().addEventListener("click", (e: MouseEvent) => {
        e.stopPropagation();
        setSelected(issue);
      });

      markersRef.current.push(marker);
      bounds.extend([longitude, latitude]);
    }

    if (mappable.length === 1 && mappable[0]?.location) {
      map.flyTo({
        center: [mappable[0].location.longitude, mappable[0].location.latitude],
        zoom: 14,
        essential: true,
      });
    } else {
      map.fitBounds(bounds, { padding: 48, maxZoom: 14, duration: 500 });
    }
  }, [issues]);

  return (
    <div className="relative overflow-hidden rounded-[var(--gb-radius-xl)] border border-[var(--gb-border)] bg-[var(--gb-surface-subtle)]">
      <div ref={containerRef} className="h-[420px] w-full" />

      {selected ? (
        <div className="absolute bottom-4 left-4 right-4 z-10 rounded-[var(--gb-radius-lg)] border border-[var(--gb-border)] bg-white p-4 shadow-[var(--gb-shadow-md)] sm:right-auto sm:w-[360px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-[var(--gb-ink)]">
              {selected.complaintCode}
            </span>
            <IssueStatusBadge status={selected.status} />
          </div>
          <h3 className="mt-1.5 line-clamp-1 text-sm font-bold text-[var(--gb-ink)]">
            {selected.title}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-[var(--gb-ink-muted)]">
            {selected.category.name} ·{" "}
            {selected.location?.formattedAddress ??
              `${selected.location?.latitude.toFixed(4)}, ${selected.location?.longitude.toFixed(4)}`}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-xs font-medium text-[var(--gb-ink-muted)] hover:text-[var(--gb-ink)]"
            >
              Close
            </button>
            <Link href={`/reviewer/${selected.id}`}>
              <Button size="sm">
                Inspect Complaint
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
