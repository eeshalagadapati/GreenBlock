import { Controller, Get, Query } from "@nestjs/common";
import { reverseGeocodeQuerySchema } from "@greenblock/shared";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { LocationsService } from "./locations.service";

@Controller("locations")
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Get("reverse-geocode")
  async reverseGeocode(
    @Query(new ZodValidationPipe(reverseGeocodeQuerySchema))
    query: {
      latitude: number;
      longitude: number;
    },
  ) {
    const result = await this.locationsService.reverseGeocode(query.latitude, query.longitude);
    return {
      success: true,
      data: result,
    };
  }
}
