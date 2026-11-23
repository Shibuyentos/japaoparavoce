import { STORE_TIME_ZONE } from '#lib/config.ts';
import { CUSTOMER } from './scenario.ts';

const HOUR = 3600000;

function formatter(timeZone: string) {
	return new Intl.DateTimeFormat('pt-BR', {
		weekday: 'short',
		day: '2-digit',
		month: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		timeZone
	});
}

const customerFormat = formatter(CUSTOMER.timeZone);
const storeFormat = formatter(STORE_TIME_ZONE);
const shortDate = new Intl.DateTimeFormat('pt-BR', {
	day: '2-digit',
	month: '2-digit',
	timeZone: CUSTOMER.timeZone
});

// Prazos da demonstração contados a partir de agora, para as datas fazerem sentido em qualquer dia.
export function hoursFromNow(hours: number): Date {
	return new Date(Date.now() + hours * HOUR);
}

// A cliente vê as datas no fuso dela; a irmã, no horário do Japão.
export function customerTime(date: Date): string {
	return customerFormat.format(date);
}

export function storeTime(date: Date): string {
	return storeFormat.format(date);
}

export function customerDay(date: Date): string {
	return shortDate.format(date);
}
