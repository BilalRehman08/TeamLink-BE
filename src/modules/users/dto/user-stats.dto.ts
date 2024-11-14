export interface StatWithChange {
   count: number;
   change: number;
}

export class UserStatsDto {
   scrapingJobs: StatWithChange;
   emailCampaigns: StatWithChange;
   contactLists: StatWithChange;
   emailConnections: StatWithChange;
}