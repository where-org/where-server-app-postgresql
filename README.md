<p align="right">
  EN | <a href="https://github.com/where-org/where-server-app-postgresql/blob/main/README.ja.md">JA</a>
</p>

<h1 align="center">where-server-app-postgresql</h1>

<p align="center">
  <i>where-server-app-module. Provides access to PostgreSQL</i>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@where-org/where-server-app-postgresql"><img src="https://img.shields.io/npm/v/@where-org/where-server-app-postgresql?labelColor=222&color=fff" alt="npm"></a>
  <a href="https://www.npmjs.com/package/@where-org/where-server-app-postgresql"><img src="https://img.shields.io/node/v/@where-org/where-server-app-postgresql?labelColor=222&color=fff" alt="Node.js"></a>
  <a href="https://github.com/where-org/where-server-app-postgresql/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/@where-org/where-server-app-postgresql?labelColor=222&color=fff" alt="License"></a>
</p>

## Installation
```sh
npm i @where-org/where-server-app-postgresql
```

## Configuration

Add the following to `config/server-app.yaml`.

- `[...]` - placeholder, replace with your value
- `${VAR:-default}` - environment variable with default value

```yaml
[APP_NAME]:

  app:
    module: '@where-org/where-server-app-postgresql'
    credential:
      host    : ${PGHOST:-localhost}
      port    : ${PGPORT:-5432}
      user    : ${PGUSER}
      password: ${PGPASSWORD}
      database: ${PGDATABASE}
```

`credential` is passed to `new pg.Pool()` as it is. Any [pool option](https://node-postgres.com/apis/pool) of the pg package can be used.

| Field      | Description          |
| ---------- | -------------------- |
| `host`     | Host of the server.  |
| `port`     | Port of the server.  |
| `user`     | User name.           |
| `password` | Password.            |
| `database` | Database name.       |

Each connection runs `SET standard_conforming_strings = on`, so that backslashes in strings are treated as plain characters.

Each scope is a table name. Create the tables beforehand. `post` uses `RETURNING id`, so each table needs an `id` column.

## Conditions

- `*` and `!*` ignore case. where-server 2.1.0 or later is required.
- `=` and `!` are case-sensitive.
- Rows with null come last in ascending order and first in descending order.
- A value that does not fit the type of the column returns 404, such as `w/id,abc` for an INTEGER column.

## Responses

- `get` returns the rows as objects.
- `post` returns `[{ id }]`, the `id` of the first inserted row.
- `put` returns `{ update: true }` and `delete` returns `{ delete: true }` for each changed row.
- `put` and `delete` that change no rows return 404.
- SQL errors (SQLSTATE class 22, 23 and 42) return 404. Other errors, such as connection or authentication errors, return 500.

## Values

| Column           | Returned as            |
| ---------------- | ---------------------- |
| INTEGER          | number                 |
| BIGINT, `count`  | string                 |
| DOUBLE PRECISION | number                 |
| NUMERIC          | string                 |
| BOOLEAN          | `true` or `false`      |
| DATE, TIMESTAMP  | ISO 8601 string in UTC |

Date values are written in the local time of the Node.js process, without a time zone.
