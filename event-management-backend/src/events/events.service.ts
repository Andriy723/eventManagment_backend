import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { QueryEventDto } from './dto/query-event.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class EventsService {
    private readonly logger = new Logger(EventsService.name);

    constructor(private prisma: PrismaService) {}

    async create(createEventDto: CreateEventDto) {
        return this.prisma.event.create({
            data: {
                ...createEventDto,
                date: new Date(createEventDto.date),
            },
        });
    }

    async findAll(queryDto: QueryEventDto) {
        const {
            category,
            location,
            dateFrom,
            dateTo,
            sortBy = 'date',
            sortOrder = 'asc',
            page = 1,
            limit = 10,
        } = queryDto;

        const where: Prisma.EventWhereInput = {};

        if (category) {
            where.category = {
                contains: category,
                mode: 'insensitive',
            };
        }

        if (location) {
            where.location = {
                contains: location,
                mode: 'insensitive',
            };
        }

        if (dateFrom || dateTo) {
            where.date = {};
            if (dateFrom) where.date.gte = new Date(dateFrom);
            if (dateTo) where.date.lte = new Date(dateTo);
        }

        if (queryDto.search) {
            where.OR = [
                {
                    title: {
                        contains: queryDto.search,
                        mode: 'insensitive',
                    },
                }
            ];
        }

        const orderBy: Prisma.EventOrderByWithRelationInput = {};
        orderBy[sortBy] = sortOrder;

        const skip = (page - 1) * limit;

        const [events, total] = await Promise.all([
            this.prisma.event.findMany({
                where,
                orderBy,
                skip,
                take: limit,
            }),
            this.prisma.event.count({ where }),
        ]);

        return {
            events,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(id: string) {
        this.logger.debug(`Looking for event with ID: ${id}`);

        if (!id || id.length < 10) {
            this.logger.error(`Invalid event ID format: ${id}`);
            throw new NotFoundException(`Invalid event ID format`);
        }

        const event = await this.prisma.event.findUnique({
            where: { id },
        });

        if (!event) {
            this.logger.error(`Event not found with ID: ${id}`);
            throw new NotFoundException(`Event with ID ${id} not found`);
        }

        this.logger.debug(`Found event: ${event.title}`);
        return event;
    }

    async update(id: string, updateEventDto: UpdateEventDto) {
        this.logger.debug(`Updating event with ID: ${id}`);
        this.logger.debug(`Update data:`, updateEventDto);

        const existingEvent = await this.findOne(id);
        this.logger.debug(`Existing event found: ${existingEvent.title}`);

        const updateData: any = { ...updateEventDto };

        if (updateEventDto.date) {
            updateData.date = new Date(updateEventDto.date);
            this.logger.debug(`Converted date to: ${updateData.date}`);
        }

        try {
            const updatedEvent = await this.prisma.event.update({
                where: { id },
                data: updateData,
            });

            this.logger.debug(`Successfully updated event: ${updatedEvent.title}`);
            return updatedEvent;
        } catch (error) {
            this.logger.error(`Error updating event:`, error);
            throw error;
        }
    }

    async remove(id: string) {
        await this.findOne(id);

        return this.prisma.event.delete({
            where: { id },
        });
    }
}