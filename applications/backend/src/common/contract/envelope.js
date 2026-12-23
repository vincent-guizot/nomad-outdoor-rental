/** Hasil list dari service: item + pagination. Handler mengubahnya ke meta.pagination. */
class Paginated {
  constructor(items, pagination, extraMeta = {}) {
    this.items = items;
    this.pagination = pagination;
    this.extraMeta = extraMeta;
  }
}

const success = ({ data = null, meta = null, message = "OK", requestId }) => ({
  success: true,
  message,
  data,
  meta,
  error: null,
  requestId,
});

const failure = ({ message, code, details = [], requestId }) => ({
  success: false,
  message,
  data: null,
  meta: null,
  error: { code, details },
  requestId,
});

module.exports = { Paginated, success, failure };
