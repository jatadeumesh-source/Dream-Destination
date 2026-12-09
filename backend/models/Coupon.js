import db from "../config/database.js";

export function createCouponModel(database = db) {
  return {
    async findCouponForValidation(code) {
      const [rows] = await database.execute(
        `SELECT id, code, discount_type, discount_value, minimum_order, maximum_discount,
                usage_limit, used_count, valid_from, valid_until, status,
                (valid_from IS NULL OR valid_from <= CURRENT_TIMESTAMP) AS has_started,
                (valid_until IS NULL OR valid_until >= CURRENT_TIMESTAMP) AS has_not_expired
         FROM coupons WHERE code = ? LIMIT 1`,
        [code]
      );
      return rows[0] || null;
    },
  };
}

const couponModel = createCouponModel();
export default couponModel;
