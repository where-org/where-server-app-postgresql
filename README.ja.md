<p align="right">
  <a href="https://github.com/where-org/where-server-app-postgresql/blob/main/README.md">EN</a> | JA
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

## インストール
```sh
npm i @where-org/where-server-app-postgresql
```

## 設定

`config/server-app.yaml` に次を書きます。

- `[...]` - プレースホルダー。値に置き換えます
- `${VAR:-default}` - 環境変数。無いときは既定値になります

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

`credential` は、`new pg.Pool()` にそのまま渡します。pg の[プールのオプション](https://node-postgres.com/apis/pool)をすべて使えます。

| キー | 説明 |
|---|---|
| `host` | サーバーのホスト |
| `port` | サーバーのポート |
| `user` | ユーザー名 |
| `password` | パスワード |
| `database` | データベース名 |

接続ごとに `SET standard_conforming_strings = on` を実行します。文字列の中のバックスラッシュを、そのままの文字として扱うためです。

scope はテーブル名です。テーブルは先に作っておきます。`post` は `RETURNING id` を使うので、テーブルに `id` 列が必要です。

## 条件

- `*` と `!*` は、大文字と小文字を区別しません。where-server 2.1.0 以降が必要です。
- `=` と `!` は、大文字と小文字を区別します。
- null の行は、昇順で末尾、降順で先頭になります。
- 列の型に合わない値は 404 を返します。例: INTEGER の列に `w/id,abc`

## 応答

- `get` は、行をオブジェクトで返します。
- `post` は `[{ id }]` を返します。最初に追加した行の `id` です。
- 変わった行ごとに、`put` は `{ update: true }`、`delete` は `{ delete: true }` を返します。
- `put` と `delete` は、変わる行が無いと 404 を返します。
- SQL のエラー（SQLSTATE のクラス 22、23、42）は 404、接続や認証などそのほかのエラーは 500 を返します。

## 返る値

| 列 | 返る値 |
|---|---|
| INTEGER | 数値 |
| BIGINT、`count` | 文字列 |
| DOUBLE PRECISION | 数値 |
| NUMERIC | 文字列 |
| BOOLEAN | `true` か `false` |
| DATE、TIMESTAMP | UTC の ISO 8601 の文字列 |

日時は、Node.js のプロセスのローカル時刻で、タイムゾーンを付けずに書き込みます。
