import pg from 'pg';

const app = async (config, where) => {

  const {common} = where;

  const {sql} = where.app,
        {status} = where.define;

  const credential = await config.requestStaticCredential(),
        pool = new pg.Pool(credential);

  const escape = {

    key: (key) => {
      const escapeKey = key.replace(/"/g, '""');
      return `"${escapeKey}"`;
    },

    value: (value) => {
      if (common.util.date.isDate(value)) {
        const dateValue = common.util.date.string(value);
        return `'${dateValue}'`;
      }

      if (typeof value !== 'string') {
        return String(value);
      }

      const escapeValue = value.replace(/'/g, "''");
      return `'${escapeValue}'`;
    }

  };

  const app = {

    run: async (q) => {

      ;;; where.log({q});

      const client = await pool.connect();
      return await client.query(q);
    },

    get: async (ref, scope, condition) => {

      const q = sql.select(scope, condition, escape);

      const res = await app.run(q).catch(err => {
        throw new where.ServerException(status.code404.number, err.message);
      });

      return res.rows;

    },

    post: async (ref, scope, data) => {

      const q = sql.insert(scope, data, escape).replace(/;$/, ' RETURNING id;');

      const res = await app.run(q).catch(err => {
        throw new where.ServerException(status.code404.number, err.message);
      });

      return [{id: res.rows.shift().id}];

    },

    put: async (ref, scope, data, condition) => {

      const q = sql.update(scope, data, condition, escape);

      const res = await app.run(q).catch(err => {
        throw new where.ServerException(status.code404.number, err.message);
      });

      return [...Array(res.rowCount)].map(() => ({update: true}));

    },

    delete: async (ref, scope, condition) => {

      const q = sql.delete(scope, condition, escape);

      const res = await app.run(q).catch(err => {
        throw new where.ServerException(status.code404.number, err.message);
      });

      return [...Array(res.rowCount)].map(() => ({delete: true}));

    }

  };

  return app;

}

export { app };
