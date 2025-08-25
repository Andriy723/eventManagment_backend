import { IsString, IsDateString, IsOptional, IsUrl, MinLength, MaxLength } from 'class-validator';

export class CreateEventDto {
    @IsString()
    @MinLength(1)
    @MaxLength(200)
    title: string;

    @IsString()
    @IsOptional()
    @MaxLength(1000)
    description?: string;

    @IsDateString()
    date: string;

    @IsString()
    @MinLength(1)
    @MaxLength(200)
    location: string;

    @IsString()
    @MinLength(1)
    @MaxLength(100)
    category: string;

    @IsOptional()
    @IsString()
    @IsUrl()
    @MaxLength(500)
    mapUrl?: string;
}