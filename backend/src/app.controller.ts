import {
  Controller,
  Get,
  InternalServerErrorException,
  Query,
} from '@nestjs/common';
import { AppService } from './app.service';
import { supabase } from './database/supabase';

/**
 * Alert record from database
 */
export type Alert = {
  id: string;
  user_id: string;
  stock_symbol: string;
  message: string;
  created_at: string;
};

/**
 * Paginated response for alerts
 */
export type AlertsResponse = {
  data: Alert[];
  count: number;
  hasMore: boolean;
};

@Controller()
export class AppController {
  // Pagination defaults
  private readonly DEFAULT_LIMIT = 50;
  private readonly MAX_LIMIT = 100;

  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  /**
   * Fetch recent alerts with pagination
   * @param offset Number of alerts to skip (default: 0)
   * @param limit Number of alerts to fetch (default: 50, max: 100)
   * @returns Paginated alerts sorted by newest first
   */
  @Get('alerts')
  async getAlerts(
    @Query('offset') offset?: string,
    @Query('limit') limit?: string,
  ): Promise<AlertsResponse> {
    try {
      // Parse and validate pagination params
      const parsedOffset = Math.max(0, parseInt(offset || '0', 10));
      let parsedLimit = parseInt(limit || this.DEFAULT_LIMIT.toString(), 10);

      // Enforce limits
      if (isNaN(parsedLimit) || parsedLimit < 1) {
        parsedLimit = this.DEFAULT_LIMIT;
      }
      if (parsedLimit > this.MAX_LIMIT) {
        parsedLimit = this.MAX_LIMIT;
      }

      console.log(`📡 Fetching alerts: offset=${parsedOffset}, limit=${parsedLimit}`);

      // Fetch total count for pagination metadata
      const { count, error: countError } = await supabase
        .from('alerts')
        .select('*', { count: 'exact', head: true });

      if (countError) {
        console.error('❌ Failed to fetch alert count:', countError.message);
        throw new InternalServerErrorException('Failed to fetch alerts');
      }

      // Fetch paginated alerts
      const { data, error } = await supabase
        .from('alerts')
        .select('id, user_id, stock_symbol, message, created_at')
        .order('created_at', { ascending: false })
        .range(parsedOffset, parsedOffset + parsedLimit - 1);

      if (error) {
        console.error('❌ Failed to fetch alerts:', error.message);
        throw new InternalServerErrorException('Failed to fetch alerts');
      }

      const totalCount = count ?? 0;
      const alerts = (data ?? []) as Alert[];
      const hasMore = parsedOffset + parsedLimit < totalCount;

      console.log(
        `✅ Fetched ${alerts.length} alerts (total: ${totalCount}, hasMore: ${hasMore})`,
      );

      return {
        data: alerts,
        count: totalCount,
        hasMore,
      };
    } catch (err) {
      console.error('❌ Unexpected error in getAlerts:', err);
      if (err instanceof InternalServerErrorException) {
        throw err;
      }
      throw new InternalServerErrorException('Failed to fetch alerts');
    }
  }
}
