import { Controller, Get, Param, Query, UseFilters, ValidationPipe, UsePipes } from '@nestjs/common';
import { RecommendationsService } from './recommendations.service';
import { HttpExceptionFilter } from '@/common/filters/http-exception.filter';
import { Transform } from 'class-transformer';
import { IsOptional, IsNumber, IsString } from 'class-validator';

class RecommendationQueryDto {
    @IsOptional()
    @IsNumber()
    @Transform(({ value }) => parseInt(value))
    limit?: number;
}

class CategoryQueryDto {
    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsNumber()
    @Transform(({ value }) => parseInt(value))
    limit?: number;
}

@Controller('recommendations')
@UseFilters(HttpExceptionFilter)
@UsePipes(new ValidationPipe({ transform: true }))
export class RecommendationsController {
    constructor(private readonly recommendationsService: RecommendationsService) {}

    @Get('similar/:eventId')
    getSimilarEvents(@Param('eventId') eventId: string, @Query() query: RecommendationQueryDto) {
        const limit = query.limit || 5;
        return this.recommendationsService.getSimilarEvents(eventId, limit);
    }

    @Get('category')
    getEventsByCategory(@Query() query: CategoryQueryDto) {
        const { category, limit = 10 } = query;
        if (!category) {
            return [];
        }
        return this.recommendationsService.getEventsByCategory(category, limit);
    }

    @Get('upcoming')
    getUpcomingEvents(@Query() query: RecommendationQueryDto) {
        const limit = query.limit || 10;
        return this.recommendationsService.getUpcomingEvents(limit);
    }
}