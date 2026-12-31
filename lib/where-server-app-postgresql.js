import pg from 'pg';

const app = async (config, where) => {

  const {common} = where;

  const {sql} = where.app,
        {status} = where.define;

  const credential = await config.requestStaticCredential(),
        pool = new pg.Pool(credential);

  // strings are escaped by doubling quotes only, so backslashes must not be escape characters
  pool.on('connect', client => {

    client.query('SET standard_conforming_strings = on').catch(err => {
      where.log({ error: err.message });
      client.end();
    });

  });

  const escape = {

    like: 'ILIKE',

    key: (key) => {
      const escapeKey = key.replace(/"/g, '""');
      return `"${escapeKey}"`;
    },

    value: (value) => {
      if (common.util.date.isDate(value)) {

        if (isNaN(value)) {
          throw new where.ServerException(status.code400.number);
        }

        const dateValue = common.util.date.string(value);
        return `'${dateValue}'`;
      }

      // single values only (objects and arrays would be written into the SQL without quotes)
      if (value === null || value === undefined) {
        return 'NULL';
      }

      if (['number', 'boolean', 'bigint'].includes(typeof value)) {
        return String(value);
      }

      if (typeof value !== 'string') {
        throw new where.ServerException(status.code400.number);
      }

      const escapeValue = value.replace(/'/g, "''");
      return `'${escapeValue}'`;
    }

  };

  const run = async (q) => {

    ;;; where.log.debug({q});

    return await pool.query(q);
  };

  // errors of the SQL (SQLSTATE class 22 data exception, 23 integrity constraint violation,
  // 42 syntax error or access rule violation) are 404, the others are thrown as they are (500)
  const failure = (err) => {

    if (!/^(22|23|42)/.test(err.code ?? '')) {
      throw err;
    }

    throw new where.ServerException(status.code404.number, err.message);

  };

  const app = {

    get: async (ref, scope, condition) => {

      const q = sql.select(scope, condition, escape);

      const res = await run(q).catch(failure);

      return res.rows;

    },

    post: async (ref, scope, data) => {

      const q = sql.insert(scope, data, escape).replace(/;$/, ' RETURNING id;');

      const res = await run(q).catch(failure);

      return [{id: res.rows.shift().id}];

    },

    put: async (ref, scope, data, condition) => {

      const q = sql.update(scope, data, condition, escape);

      const res = await run(q).catch(failure);

      if (res.rowCount === 0) {
        throw new where.ServerException(status.code404.number);
      }

      return [...Array(res.rowCount)].map(() => ({update: true}));

    },

    delete: async (ref, scope, condition) => {

      const q = sql.delete(scope, condition, escape);

      const res = await run(q).catch(failure);

      return [...Array(res.rowCount)].map(() => ({delete: true}));

    },

    end: async () => {
      try {
        await pool.end();
        ;;; where.log('postgresql close');

      } catch(err) {
        ;;; where.log({ error: err.message });
      }
    },

  };

  return app;

}

export { app };
