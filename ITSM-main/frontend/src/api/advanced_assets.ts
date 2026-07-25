import api from './axios';

export interface StockTypeStat {
  type: string;
  count: number;
}

export interface StockDirectionStat {
  direction: string;
  count: number;
}

export interface StockStatusStat {
  statut: string;
  count: number;
}

export interface StockSituationResponse {
  by_type: StockTypeStat[];
  by_direction: StockDirectionStat[];
  by_status: StockStatusStat[];
}

export interface ContratAlert {
  id: string;
  numero_contrat: string;
  fournisseur_nom: string;
  date_fin: string;
  type_contrat: string;
  days_left: number;
}

export const getStockSituation = async () => {
  const response = await api.get<StockSituationResponse>('assets/advanced/stock-situation/');
  return response.data;
};

export const getContratAlerts = async () => {
  const response = await api.get<ContratAlert[]>('assets/advanced/contrat-alerts/');
  return response.data;
};
