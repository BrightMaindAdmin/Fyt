// Elon Musk net worth, USD. t = decimal year. Labelled points from reports/Elon Musk net worth timeline.md;
// in-between points shape the line (entertainment channel: dramatised where no figure exists, e.g. 2008 cash).
import type {Pt, Ev} from '../nw/chart';
export const POINTS: Pt[] = [
  [1989.0, 2e3], [1991, 6e3], [1995.3, -1.1e5], [1998.8, -0.8e5],
  [1999.15, 22e6], [1999.4, 21e6], [2001, 30e6], [2002.8, 175.8e6],
  [2003.6, 70e6], [2004.6, 25e6], [2006.5, 12e6], [2008.0, 4e6], [2008.75, 1.2e6], [2008.98, 0.3e6],
  [2009.5, 15e6], [2010.33, 0.2e6], [2010.5, 650e6], [2011.3, 520e6],
  [2012.2, 2e9], [2013.2, 6.7e9], [2014.2, 8.4e9], [2015.2, 12e9], [2016.2, 10.7e9], [2017.2, 13.9e9],
  [2018.2, 19.9e9], [2018.6, 16.5e9], [2019.2, 22.3e9], [2020.0, 27e9], [2020.22, 24e9],
  [2020.5, 60e9], [2020.8, 105e9], [2021.02, 188.5e9], [2021.3, 165e9], [2021.6, 190e9], [2021.85, 320e9],
  [2022.05, 270e9], [2022.3, 265e9], [2022.55, 215e9], [2022.8, 200e9], [2022.99, 138e9],
  [2023.5, 235e9], [2024.0, 225e9], [2024.3, 195e9], [2024.85, 300e9], [2024.95, 447e9],
  [2025.18, 342e9], [2025.42, 400e9], [2025.425, 366e9], [2025.6, 410e9], [2025.75, 499e9],
  [2025.96, 600e9], [2026.0, 726e9], [2026.09, 852e9], [2026.17, 839e9], [2026.44, 982e9],
  [2026.445, 1.1e12], [2026.455, 1.3e12], [2026.48, 957e9], [2026.59, 684e9], [2026.92, 859e9],
];
export const EVENTS: Ev[] = [
  {t: 1989.0, label: 'Lands in Canada'},
  {t: 1995.3, label: 'Quits Stanford · $110K debt', tone: 'down'},
  {t: 1999.15, label: 'Zip2 sold · $22M'},
  {t: 1999.4, label: 'Crashes uninsured McLaren', tone: 'down'},
  {t: 2002.8, label: 'PayPal sold · $176M'},
  {t: 2004.6, label: 'All-in: SpaceX + Tesla', tone: 'down'},
  {t: 2008.98, label: 'Christmas Eve rescue', tone: 'down'},
  {t: 2010.33, label: '"I ran out of cash"', tone: 'down'},
  {t: 2010.5, label: 'Tesla IPO'},
  {t: 2012.2, label: 'First billion'},
  {t: 2018.6, label: '"Funding secured"', tone: 'down'},
  {t: 2021.02, label: 'Passes Bezos · #1'},
  {t: 2021.85, label: 'First $300B'},
  {t: 2022.99, label: 'Biggest loss in history', tone: 'down'},
  {t: 2024.95, label: 'First $400B'},
  {t: 2025.425, label: '−$34B in one day', tone: 'down'},
  {t: 2025.75, label: 'First $500B'},
  {t: 2026.445, label: 'FIRST TRILLIONAIRE', tone: 'gold'},
  {t: 2026.59, label: 'IPO gains erased', tone: 'down'},
  {t: 2026.92, label: 'Today'},
];
