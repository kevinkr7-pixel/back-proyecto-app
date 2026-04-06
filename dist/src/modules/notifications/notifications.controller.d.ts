import type { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { NotificationsPageOptionsDto } from './dto/notifications-page-options.dto';
import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    list(user: AuthenticatedUser, pageOptionsDto: NotificationsPageOptionsDto): Promise<import("./notifications.service").NotificationsPageResponse>;
    unreadCount(user: AuthenticatedUser): Promise<{
        unreadCount: number;
    }>;
    markAsRead(user: AuthenticatedUser, id: string): Promise<{
        updated: true;
        id: string;
    }>;
    markAllAsRead(user: AuthenticatedUser): Promise<{
        updated: true;
        affected: number;
    }>;
}
