"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const page_meta_dto_1 = require("../../common/dto/page-meta.dto");
const notification_entity_1 = require("./entities/notification.entity");
let NotificationsService = class NotificationsService {
    notificationRepository;
    constructor(notificationRepository) {
        this.notificationRepository = notificationRepository;
    }
    async createOne(input) {
        const notification = this.notificationRepository.create({
            userId: input.userId,
            type: input.type,
            title: input.title,
            message: input.message,
            metadata: input.metadata && Object.keys(input.metadata).length > 0
                ? JSON.stringify(input.metadata)
                : null,
            isRead: false,
            readAt: null,
        });
        await this.notificationRepository.save(notification);
    }
    async createMany(inputs) {
        if (inputs.length === 0) {
            return;
        }
        const rows = inputs.map((input) => this.notificationRepository.create({
            userId: input.userId,
            type: input.type,
            title: input.title,
            message: input.message,
            metadata: input.metadata && Object.keys(input.metadata).length > 0
                ? JSON.stringify(input.metadata)
                : null,
            isRead: false,
            readAt: null,
        }));
        await this.notificationRepository.save(rows);
    }
    async listForUser(userId, pageOptionsDto) {
        const query = this.notificationRepository
            .createQueryBuilder('notification')
            .where('notification.userId = :userId', { userId });
        if (typeof pageOptionsDto.isRead === 'boolean') {
            query.andWhere('notification.isRead = :isRead', {
                isRead: pageOptionsDto.isRead,
            });
        }
        const normalizedSearch = pageOptionsDto.search?.trim().toLowerCase();
        if (normalizedSearch) {
            const search = `%${normalizedSearch}%`;
            query.andWhere(new typeorm_2.Brackets((subQuery) => {
                subQuery
                    .where('LOWER(notification.title) LIKE :search', { search })
                    .orWhere('LOWER(notification.message) LIKE :search', { search });
            }));
        }
        query
            .orderBy('notification.createdAt', 'DESC')
            .skip(pageOptionsDto.skip)
            .take(pageOptionsDto.take);
        const [rows, itemCount] = await query.getManyAndCount();
        const unreadCount = await this.notificationRepository.count({
            where: {
                userId,
                isRead: false,
            },
        });
        return {
            data: rows.map((row) => this.toNotificationItem(row)),
            meta: new page_meta_dto_1.PageMetaDto({
                pageOptionsDto,
                itemCount,
            }),
            unreadCount,
        };
    }
    async getUnreadCount(userId) {
        const unreadCount = await this.notificationRepository.count({
            where: {
                userId,
                isRead: false,
            },
        });
        return { unreadCount };
    }
    async markAsRead(userId, notificationId) {
        const result = await this.notificationRepository.update({
            id: notificationId,
            userId,
            isRead: false,
        }, {
            isRead: true,
            readAt: new Date(),
        });
        if (!result.affected) {
            return {
                updated: true,
                id: notificationId,
            };
        }
        return {
            updated: true,
            id: notificationId,
        };
    }
    async markAllAsRead(userId) {
        const unreadRows = await this.notificationRepository.find({
            where: {
                userId,
                isRead: false,
            },
            select: ['id'],
        });
        if (unreadRows.length === 0) {
            return {
                updated: true,
                affected: 0,
            };
        }
        const now = new Date();
        const unreadIds = unreadRows.map((row) => row.id);
        await this.notificationRepository.update({
            userId,
            id: (0, typeorm_2.In)(unreadIds),
        }, {
            isRead: true,
            readAt: now,
        });
        return {
            updated: true,
            affected: unreadIds.length,
        };
    }
    toNotificationItem(notification) {
        return {
            id: notification.id,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            metadata: this.parseMetadata(notification.metadata),
            isRead: notification.isRead,
            readAt: notification.readAt,
            createdAt: notification.createdAt,
        };
    }
    parseMetadata(metadata) {
        if (!metadata) {
            return null;
        }
        try {
            const parsed = JSON.parse(metadata);
            if (!parsed || typeof parsed !== 'object') {
                return null;
            }
            return parsed;
        }
        catch {
            return null;
        }
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.NotificationEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map