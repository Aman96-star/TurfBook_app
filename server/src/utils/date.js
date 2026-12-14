// All booking logic runs on Indian Standard Time (turfs are in Hyderabad)
const TZ = 'Asia/Kolkata';

export const todayIST = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ }); // YYYY-MM-DD

export const currentHourIST = () =>
  Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: TZ }).format(new Date()));

export const isValidDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s));
