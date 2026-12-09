import couponModel from "../models/Coupon.js";
import { calculateDiscountCents, fromCents, toCents } from "../utils/formatCurrency.js";

export function createCouponService(model = couponModel) {
  return {
    async validate(code, orderAmountCents) {
      const coupon = await model.findCouponForValidation(code);
      if (!coupon) return { status: "unavailable" };
      if (coupon.status !== "active") return { status: "unavailable" };
      if (!Number(coupon.has_started)) return { status: "not_started" };
      if (!Number(coupon.has_not_expired)) return { status: "expired" };
      if (coupon.usage_limit !== null && coupon.usage_limit !== undefined && Number(coupon.used_count || 0) >= Number(coupon.usage_limit)) {
        return { status: "usage_limit" };
      }
      const minimumOrderCents = toCents(coupon.minimum_order ?? "0.00");
      if (orderAmountCents < minimumOrderCents) return { status: "minimum_order", minimumOrder: fromCents(minimumOrderCents) };

      const discountCents = calculateDiscountCents(orderAmountCents, coupon.discount_type, coupon.discount_value, coupon.maximum_discount);
      const payableCents = orderAmountCents - discountCents;
      return {
        status: "valid",
        coupon: {
          code: coupon.code,
          discount_type: coupon.discount_type,
          discount_value: String(coupon.discount_value),
          minimum_order: fromCents(minimumOrderCents),
          maximum_discount: coupon.maximum_discount === null ? null : fromCents(toCents(coupon.maximum_discount)),
        },
        order_amount: fromCents(orderAmountCents),
        discount_amount: fromCents(discountCents),
        final_payable_amount: fromCents(payableCents),
      };
    },
  };
}

const couponService = createCouponService();
export default couponService;
