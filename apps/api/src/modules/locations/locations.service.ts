import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { coordinatesSchema, type ReverseGeocodeResponse } from "@greenblock/shared";
import type { ApiEnv } from "../../common/config/env.schema";

interface NominatimAddress {
  road?: string;
  pedestrian?: string;
  footway?: string;
  hamlet?: string;
  village?: string;
  locality?: string;
  neighbourhood?: string;
  suburb?: string;
  city_district?: string;
  subdistrict?: string;
  township?: string;
  county?: string;
  state_district?: string;
  district?: string;
  city?: string;
  town?: string;
  municipality?: string;
  state?: string;
  region?: string;
  country?: string;
  postcode?: string;
  country_code?: string;
}

interface NominatimPayload {
  display_name?: string;
  address?: NominatimAddress;
}

@Injectable()
export class LocationsService {
  private readonly logger = new Logger(LocationsService.name);

  constructor(private readonly configService: ConfigService<ApiEnv, true>) {}

  validateCoordinates(latitude: number, longitude: number, accuracyMeters?: number) {
    return coordinatesSchema.parse({ latitude, longitude, accuracyMeters });
  }

  async reverseGeocode(latitude: number, longitude: number): Promise<ReverseGeocodeResponse> {
    this.validateCoordinates(latitude, longitude);
    const provider = this.configService.get("GEOCODING_PROVIDER", { infer: true });
    const userAgent = this.configService.get("GEOCODING_USER_AGENT", { infer: true });

    if (process.env["NODE_ENV"] === "test") {
      return this.unavailableResponse(provider);
    }

    try {
      const url = new URL("https://nominatim.openstreetmap.org/reverse");
      url.searchParams.set("format", "jsonv2");
      url.searchParams.set("lat", String(latitude));
      url.searchParams.set("lon", String(longitude));
      url.searchParams.set("addressdetails", "1");

      const response = await fetch(url.toString(), {
        headers: {
          "User-Agent": userAgent,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(3500),
      });

      if (!response.ok) {
        this.logger.warn(`Reverse geocoding returned HTTP ${response.status}`);
        return this.unavailableResponse(provider);
      }

      const payload = (await response.json()) as NominatimPayload;
      const addr = payload.address ?? {};

      const street = addr.road ?? addr.pedestrian ?? addr.footway ?? null;
      const locality =
        addr.village ?? addr.hamlet ?? addr.locality ?? addr.neighbourhood ?? addr.suburb ?? null;
      const neighborhood = addr.neighbourhood ?? addr.suburb ?? addr.city_district ?? locality;
      const city = addr.city ?? addr.town ?? addr.municipality ?? null;
      const subdistrict =
        addr.subdistrict ?? addr.township ?? addr.city_district ?? addr.county ?? null;
      const district =
        addr.state_district ?? addr.district ?? (addr.subdistrict ? addr.county : null) ?? null;
      const state = addr.state ?? addr.region ?? null;
      const country = addr.country ?? null;
      const postalCode = addr.postcode ?? null;
      const countryCode = addr.country_code ? addr.country_code.toUpperCase() : null;

      return {
        available: Boolean(payload.display_name || street || locality || city || state),
        formattedAddress: payload.display_name ?? null,
        street,
        locality,
        neighborhood,
        city,
        subdistrict,
        district,
        state,
        country,
        postalCode,
        countryCode,
        provider,
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown geocoding error";
      this.logger.warn(`Reverse geocoding degraded gracefully: ${message}`);
      return this.unavailableResponse(provider);
    }
  }

  private unavailableResponse(provider: string): ReverseGeocodeResponse {
    return {
      available: false,
      formattedAddress: null,
      street: null,
      locality: null,
      neighborhood: null,
      city: null,
      subdistrict: null,
      district: null,
      state: null,
      country: null,
      postalCode: null,
      countryCode: null,
      provider,
    };
  }
}
