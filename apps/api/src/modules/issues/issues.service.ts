import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class IssuesService {
  constructor(private readonly prisma: PrismaService) {}

  async listActiveCategories() {
    return this.prisma.issueCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        iconKey: true,
        sortOrder: true,
      },
    });
  }
}
