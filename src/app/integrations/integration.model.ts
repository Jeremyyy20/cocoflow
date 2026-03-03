export interface Integration {
  id: string;
  type: 'google-sheet' | 'excel' | 'slack';
  config: any;
  enabled: boolean;
}
