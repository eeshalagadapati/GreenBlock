import { Injectable } from "@nestjs/common";
import { coordinatesSchema } from "@greenblock/shared";

export interface ReverseGeocodeResult {
  readonly formattedAddress: string | null;
  readonly street: string | null;
  readonly neighborhood: string | null;
  readonly city: string | null;
  readonly postalCode: string | null;
  readonly countryCode: string | null;
  readonly provider: string;
}

@Injectable()
export class LocationsService {
  validateCoordinates(latitude: number, longitude: number, accuracyMeters?: number) {
    return coordinatesSchema.parse({ latitude, longitude, accuracyMeters });
  }
}
