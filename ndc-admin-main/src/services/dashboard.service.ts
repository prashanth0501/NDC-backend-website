import { getRequest } from "./httpServices";

export interface DashboardStats {
  contactUsCount: number;
  blogsCount: number;
  notificationsCount: number;
  recentNotifications: Array<{ text: string; date?: string; link?: string }>;
  departmentLogs: Array<{ _id: string; timestamp: string; user: string; action: string; resource: string; createdAt: string }>;
  otherLogs: Array<{ _id: string; timestamp: string; user: string; action: string; resource: string; createdAt: string }>;
}

export const getDashboardStats = async () => {
  return await getRequest<DashboardStats>("/dashboard/stats");
};
