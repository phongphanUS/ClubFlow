import { Pool } from 'pg';

export function required(name) {
  const value = process.env[name];
  if (!value?.trim()) throw new Error(name + ' is required');
  return value;
}

export function database() {
  return new Pool({ connectionString: required('DATABASE_URL') });
}
