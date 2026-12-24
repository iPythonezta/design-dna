// Only the icons the deck uses (lucide, the same set as the product).
import car from 'lucide-static/icons/car.svg';
import calendar from 'lucide-static/icons/calendar-days.svg';
import map from 'lucide-static/icons/map.svg';
import compass from 'lucide-static/icons/compass.svg';
import bag from 'lucide-static/icons/shopping-bag.svg';
import users from 'lucide-static/icons/users.svg';
import lost from 'lucide-static/icons/package-search.svg';
import receipt from 'lucide-static/icons/receipt.svg';
import star from 'lucide-static/icons/star.svg';
import briefcase from 'lucide-static/icons/briefcase.svg';
import cap from 'lucide-static/icons/graduation-cap.svg';
import help from 'lucide-static/icons/message-circle-question-mark.svg';
import clipboard from 'lucide-static/icons/clipboard-list.svg';
import bookOpen from 'lucide-static/icons/book-open.svg';
import heart from 'lucide-static/icons/heart-handshake.svg';
import dashboard from 'lucide-static/icons/layout-dashboard.svg';
import bell from 'lucide-static/icons/bell.svg';
import search from 'lucide-static/icons/search.svg';
import arrow from 'lucide-static/icons/arrow-right.svg';
import arrowDown from 'lucide-static/icons/arrow-down.svg';
import arrowUpRight from 'lucide-static/icons/arrow-up-right.svg';
import check from 'lucide-static/icons/check.svg';
import x from 'lucide-static/icons/x.svg';
import pin from 'lucide-static/icons/map-pin.svg';
import clock from 'lucide-static/icons/clock.svg';
import wallet from 'lucide-static/icons/wallet.svg';
import laptop from 'lucide-static/icons/laptop.svg';
import cpu from 'lucide-static/icons/cpu.svg';
import bed from 'lucide-static/icons/bed-double.svg';
import shapes from 'lucide-static/icons/shapes.svg';
import settings from 'lucide-static/icons/settings.svg';
import mountain from 'lucide-static/icons/mountain.svg';
import lock from 'lucide-static/icons/lock.svg';
import shield from 'lucide-static/icons/shield.svg';
import key from 'lucide-static/icons/key.svg';
import database from 'lucide-static/icons/database.svg';
import server from 'lucide-static/icons/server.svg';
import cloud from 'lucide-static/icons/cloud.svg';
import image from 'lucide-static/icons/image.svg';
import mail from 'lucide-static/icons/mail.svg';
import userRound from 'lucide-static/icons/user-round.svg';
import lifebuoy from 'lucide-static/icons/life-buoy.svg';
import calculator from 'lucide-static/icons/calculator.svg';
import folder from 'lucide-static/icons/folder.svg';
import globe from 'lucide-static/icons/globe.svg';
import building from 'lucide-static/icons/building-2.svg';
import chevron from 'lucide-static/icons/chevron-down.svg';
import layers from 'lucide-static/icons/layers.svg';

const raw = { car, calendar, map, compass, bag, users, lost, receipt, star, briefcase, cap, help, clipboard, bookOpen, heart, dashboard, bell, search, arrow, arrowDown, arrowUpRight, check, x, pin, clock, wallet, laptop, cpu, bed, shapes, settings, mountain, lock, shield, key, database, server, cloud, image, mail, userRound, lifebuoy, calculator, folder, globe, building, chevron, layers };

/** Icon name -> the drawing inside the svg tag. */
export const ICONS = Object.fromEntries(
  Object.entries(raw).map(([name, svg]) => [name, svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>')).trim()]),
);
