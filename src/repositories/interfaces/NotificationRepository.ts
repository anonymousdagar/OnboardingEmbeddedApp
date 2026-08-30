export interface NotificationRepository {
  listForUser(userId: string): Promise<Array<{ notificationId: string; title: string; status: string }>>;
}

