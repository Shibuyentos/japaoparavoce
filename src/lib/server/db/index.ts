import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import { DATABASE_URL } from '$app/env/private';
import * as schema from './schema';

type Database = LibSQLDatabase<typeof schema>;

let connection: Database | undefined;

function connect(): Database {
	if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');
	return drizzle(createClient({ url: DATABASE_URL }), { schema, casing: 'snake_case' });
}

// A conexão só abre na primeira consulta. No build, o SvelteKit importa as rotas numa worker
// thread só para analisá-las, e abrir o SQLite nativo ali derruba o processo ao final; como
// a análise não consulta nada, a conexão não chega a abrir. Já o prerender (versão estática)
// consulta o banco de verdade para gerar as páginas.
export const db: Database = new Proxy({} as Database, {
	get(_target, property) {
		connection ??= connect();
		const value = Reflect.get(connection, property, connection);
		return typeof value === 'function' ? value.bind(connection) : value;
	}
});
