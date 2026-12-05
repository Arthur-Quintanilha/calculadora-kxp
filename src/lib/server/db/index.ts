import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { DATABASE_URL } from '$app/env/private';
import { opcoesDeConexao } from './conexao';

if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

const { url, host } = opcoesDeConexao(DATABASE_URL);
const client = postgres(url, host ? { host } : {});

export const db = drizzle(client, { schema });
