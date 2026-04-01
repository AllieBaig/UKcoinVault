import { Coin } from '../types';

const BASE_URL = 'https://api.coingecko.com/api/v3';

export async function getTopCoins(limit: number = 10): Promise<Coin[]> {
  try {
    const response = await fetch(
      `${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=true`
    );
    if (!response.ok) throw new Error('Failed to fetch coins');
    return await response.json();
  } catch (error) {
    console.error('Error fetching coins:', error);
    return [];
  }
}

export async function getCoinDetails(id: string): Promise<Coin | null> {
  try {
    const response = await fetch(
      `${BASE_URL}/coins/markets?vs_currency=usd&ids=${id}&sparkline=true`
    );
    if (!response.ok) throw new Error('Failed to fetch coin details');
    const data = await response.json();
    return data[0] || null;
  } catch (error) {
    console.error('Error fetching coin details:', error);
    return null;
  }
}
