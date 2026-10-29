export const DATA_MODE = import.meta.env.VITE_DATA_MODE || 'mock';

export const isMockMode = DATA_MODE === 'mock';
export const isLiveMode = DATA_MODE === 'live';

export const KITABISA_URL = 'https://kitabisa.com/campaign/sedekahuntukdoesuniversity';
