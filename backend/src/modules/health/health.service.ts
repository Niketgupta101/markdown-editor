import { Injectable, Logger } from "@nestjs/common";
import { GOTENBERG_URL } from "../../app.constants.js";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class HealthService {
  readonly logger = new Logger(HealthService.name);

  constructor(readonly prismaService: PrismaService) {}

  async getHealth() {
    const [isDatabaseUp, isGotenbergUp] = await Promise.all([
      this._isUp("Database", () => this.prismaService.document.count()),
      this._isUp("Gotenberg", () => this._pingGotenberg()),
    ]);

    return { isDatabaseUp, isGotenbergUp };
  }

  async _isUp(name: string, check: () => Promise<unknown>) {
    try {
      await check();
      return true;
    } catch (error) {
      this.logger.warn(`${name} is down: ${error}`);
      return false;
    }
  }

  async _pingGotenberg() {
    const response = await fetch(`${GOTENBERG_URL}/health`, { signal: AbortSignal.timeout(2000) });

    if (!response.ok) {
      throw new Error(`Gotenberg answered ${response.status}`);
    }
  }
}
