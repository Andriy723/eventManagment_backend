import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    UseFilters,
    UseGuards,
    ValidationPipe,
    UsePipes,
    Logger,
    ParseUUIDPipe,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { QueryEventDto } from './dto/query-event.dto';
import { HttpExceptionFilter } from '@/common/filters/http-exception.filter';
import { ValidationGuard } from '@/common/guards/validation.guard';

@Controller('events')
@UseFilters(HttpExceptionFilter)
@UseGuards(ValidationGuard)
@UsePipes(new ValidationPipe({ transform: true }))
export class EventsController {
    private readonly logger = new Logger(EventsController.name);

    constructor(private readonly eventsService: EventsService) {}

    @Post()
    create(@Body() createEventDto: CreateEventDto) {
        this.logger.debug('POST /events called');
        this.logger.debug('Create event data:', createEventDto);
        return this.eventsService.create(createEventDto);
    }

    @Get()
    findAll(@Query() queryDto: QueryEventDto) {
        this.logger.debug('GET /events called');
        this.logger.debug('Query parameters:', queryDto);
        return this.eventsService.findAll(queryDto);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        this.logger.debug(`GET /events/${id} called`);
        return this.eventsService.findOne(id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateEventDto: UpdateEventDto) {
        this.logger.debug(`PATCH /events/${id} called`);
        this.logger.debug('ID parameter:', id);
        this.logger.debug('Update data:', updateEventDto);

        if (!id || id.trim() === '') {
            this.logger.error('Empty or invalid ID provided');
            throw new Error('Event ID is required');
        }

        return this.eventsService.update(id, updateEventDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        this.logger.debug(`DELETE /events/${id} called`);
        return this.eventsService.remove(id);
    }
}