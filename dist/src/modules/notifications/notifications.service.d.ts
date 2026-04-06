import { Repository } from 'typeorm';
import { PageMetaDto } from '../../common/dto/page-meta.dto';
import { NotificationsPageOptionsDto } from './dto/notifications-page-options.dto';
import { NotificationEntity } from './entities/notification.entity';
export interface NotificationItem {
    id: string;
    type: string;
    title: string;
    message: string;
    metadata: Record<string, unknown> | null;
    isRead: boolean;
    readAt: Date | null;
    createdAt: Date;
}
export interface NotificationsPageResponse {
    data: NotificationItem[];
    meta: PageMetaDto;
    unreadCount: number;
}
interface CreateNotificationInput {
    userId: string;
    type: string;
    title: string;
    message: string;
    metadata?: Record<string, unknown> | null;
}
export declare class NotificationsService {
    private readonly notificationRepository;
    constructor(notificationRepository: Repository<NotificationEntity>);
    createOne(input: CreateNotificationInput): Promise<void>;
    createMany(inputs: CreateNotificationInput[]): Promise<void>;
    listForUser(userId: string, pageOptionsDto: NotificationsPageOptionsDto): Promise<NotificationsPageResponse>;
    getUnreadCount(userId: string): Promise<{
        unreadCount: number;
    }>;
    markAsRead(userId: string, notificationId: string): Promise<{
        updated: true;
        id: string;
    }>;
    markAllAsRead(userId: string): Promise<{
        updated: true;
        affected: number;
    }>;
    private toNotificationItem;
    private parseMetadata;
}
export {};
