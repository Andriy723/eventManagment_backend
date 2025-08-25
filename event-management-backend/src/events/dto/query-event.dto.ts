import { IsOptional, IsString, IsDateString, IsIn } from 'class-validator';
import { Transform } from 'class-transformer';

export class QueryEventDto {
    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    location?: string;

    @IsOptional()
    @IsDateString()
    dateFrom?: string;

    @IsOptional()
    @IsDateString()
    dateTo?: string;

    @IsOptional()
    @IsString()
    @IsIn(['date', 'title', 'category', 'location'])
    sortBy?: string;

    @IsOptional()
    @IsString()
    @IsIn(['asc', 'desc'])
    sortOrder?: 'asc' | 'desc';

    @IsOptional()
    @Transform(({ value }) => parseInt(value))
    page?: number;

    @IsOptional()
    @Transform(({ value }) => parseInt(value))
    limit?: number;

    @IsOptional()
    @IsString()
    search?: string;
}