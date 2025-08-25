import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { Event } from '@prisma/client';

interface SimilarityScore {
    event: Event;
    score: number;
}

@Injectable()
export class RecommendationsService {
    constructor(private prisma: PrismaService) {}

    async getSimilarEvents(eventId: string, limit: number = 5): Promise<Event[]> {
        const targetEvent = await this.prisma.event.findUnique({
            where: { id: eventId },
        });

        if (!targetEvent) {
            return [];
        }

        const allEvents = await this.prisma.event.findMany({
            where: {
                id: {
                    not: eventId,
                },
            },
        });

        const similarityScores: SimilarityScore[] = allEvents.map(event => ({
            event,
            score: this.calculateSimilarity(targetEvent, event),
        }));

        similarityScores.sort((a, b) => b.score - a.score);

        return similarityScores.slice(0, limit).map(item => item.event);
    }

    private calculateSimilarity(event1: Event, event2: Event): number {
        let score = 0;

        if (event1.category.toLowerCase() === event2.category.toLowerCase()) {
            score += 40;
        }

        const location1 = event1.location.toLowerCase();
        const location2 = event2.location.toLowerCase();

        if (location1 === location2) {
            score += 30;
        } else if (location1.includes(location2) || location2.includes(location1)) {
            score += 15;
        }

        const dateDiff = Math.abs(event1.date.getTime() - event2.date.getTime());
        const daysDiff = dateDiff / (1000 * 60 * 60 * 24);

        if (daysDiff <= 7) {
            score += 30;
        } else if (daysDiff <= 30) {
            score += 15;
        }

        return score;
    }

    async getEventsByCategory(category: string, limit: number = 10): Promise<Event[]> {
        return this.prisma.event.findMany({
            where: {
                category: {
                    contains: category,
                    mode: 'insensitive',
                },
            },
            take: limit,
            orderBy: {
                date: 'asc',
            },
        });
    }

    async getUpcomingEvents(limit: number = 10): Promise<Event[]> {
        return this.prisma.event.findMany({
            where: {
                date: {
                    gte: new Date(),
                },
            },
            take: limit,
            orderBy: {
                date: 'asc',
            },
        });
    }
}