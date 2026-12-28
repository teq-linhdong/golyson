/** `fixture`: dùng dự báo giả, không gọi mạng (cho test). */
export const weatherSource = process.env.WEATHER_SOURCE === 'fixture' ? 'fixture' : 'open-meteo';
