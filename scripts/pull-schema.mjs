// Saves the running room-sync API's schema to graphql/schema.graphql.
// room-sync builds its schema in memory (code first), so the contract is copied here and committed;
// codegen and CI read the file and never need a running API.
import { writeFile } from 'node:fs/promises';
import { buildClientSchema, getIntrospectionQuery, printSchema } from 'graphql';

const url = process.env.SCHEMA_URL ?? 'http://localhost:3000/graphql';

const response = await fetch(url, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ query: getIntrospectionQuery() }),
});
if (!response.ok) throw new Error(`${url} answered ${response.status}`);

const { data, errors } = await response.json();
if (errors?.length) throw new Error(errors.map((e) => e.message).join('; '));

const sdl = printSchema(buildClientSchema(data));
await writeFile(new URL('../graphql/schema.graphql', import.meta.url), `${sdl}\n`);
console.log(`schema saved from ${url}`);
