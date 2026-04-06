import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Repository } from 'typeorm';

import { PageDto } from '../../common/dto/page.dto';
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

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notificationRepository: Repository<NotificationEntity>,
  ) {}

  async createOne(input: CreateNotificationInput): Promise<void> {
    const notification = this.notificationRepository.create({
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      metadata:
        input.metadata && Object.keys(input.metadata).length > 0
          ? JSON.stringify(input.metadata)
          : null,
      isRead: false,
      readAt: null,
    });

    await this.notificationRepository.save(notification);
  }

  async createMany(inputs: CreateNotificationInput[]): Promise<void> {
    if (inputs.length === 0) {
      return;
    }

    const rows = inputs.map((input) =>
      this.notificationRepository.create({
        userId: input.userId,
        type: input.type,
        title: input.title,
        message: input.message,
        metadata:
          input.metadata && Object.keys(input.metadata).length > 0
            ? JSON.stringify(input.metadata)
            : null,
        isRead: false,
        readAt: null,
      }),
    );

    await this.notificationRepository.save(rows);
  }

  async listForUser(
    userId: string,
    pageOptionsDto: NotificationsPageOptionsDto,
  ): Promise<NotificationsPageResponse> {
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

      query.andWhere(
        new Brackets((subQuery) => {
          subQuery
            .where('LOWER(notification.title) LIKE :search', { search })
            .orWhere('LOWER(notification.message) LIKE :search', { search });
        }),
      );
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
      meta: new PageMetaDto({
        pageOptionsDto,
        itemCount,
      }),
      unreadCount,
    };
  }

  async getUnreadCount(userId: string): Promise<{ unreadCount: number }> {
    const unreadCount = await this.notificationRepository.count({
      where: {
        userId,
        isRead: false,
      },
    });

    return { unreadCount };
  }

  async markAsRead(
    userId: string,
    notificationId: string,
  ): Promise<{ updated: true; id: string }> {
    const result = await this.notificationRepository.update(
      {
        id: notificationId,
        userId,
        isRead: false,
      },
      {
        isRead: true,
        readAt: new Date(),
      },
    );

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

  async markAllAsRead(userId: string): Promise<{ updated: true; affected: number }> {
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

    await this.notificationRepository.update(
      {
        userId,
        id: In(unreadIds),
      },
      {
        isRead: true,
        readAt: now,
      },
    );

    return {
      updated: true,
      affected: unreadIds.length,
    };
  }

  private toNotificationItem(notification: NotificationEntity): NotificationItem {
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

  private parseMetadata(
    metadata: string | null,
  ): Record<string, unknown> | null {
    if (!metadata) {
      return null;
    }

    try {
      const parsed = JSON.parse(metadata) as Record<string, unknown>;
      if (!parsed || typeof parsed !== 'object') {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }
}
