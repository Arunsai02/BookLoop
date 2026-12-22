const assert = require('node:assert/strict');
const { test } = require('node:test');
const Listing = require('../src/models/Listing.model');
const { getListings } = require('../src/services/listing.service');

test('browse results exclude rent listings, including when rent is requested explicitly', async (context) => {
  const originalCountDocuments = Listing.countDocuments;
  const originalFind = Listing.find;
  let countFilter;
  let resultFilter;

  context.after(() => {
    Listing.countDocuments = originalCountDocuments;
    Listing.find = originalFind;
  });

  Listing.countDocuments = async (filter) => {
    countFilter = filter;
    return 0;
  };
  Listing.find = (filter) => {
    resultFilter = filter;
    const query = {
      populate() { return query; },
      sort() { return query; },
      skip() { return query; },
      limit() { return Promise.resolve([]); },
    };
    return query;
  };

  const result = await getListings({ type: 'rent' });

  assert.deepEqual(countFilter.type, { $in: ['sell', 'exchange'] });
  assert.deepEqual(resultFilter.type, { $in: ['sell', 'exchange'] });
  assert.equal(result.pagination.total, 0);
});
