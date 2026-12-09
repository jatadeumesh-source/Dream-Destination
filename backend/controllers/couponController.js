import couponService from "../services/couponService.js";
import { validateCouponRequest } from "../validators/couponValidator.js";

export function createCouponController(service = couponService) {
  return {
    validate: async (req, res) => {
      const parsed = validateCouponRequest(req.body);
      if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
      try {
        const result = await service.validate(parsed.value.code, parsed.value.orderAmountCents);
        if (result.status === "valid") return res.status(200).json({ success: true, ...result });
        if (result.status === "minimum_order") return res.status(422).json({ success: false, message: "Order amount does not meet the coupon minimum", minimum_order: result.minimumOrder });
        if (result.status === "usage_limit") return res.status(422).json({ success: false, message: "Coupon usage limit has been reached" });
        if (["not_started", "expired", "unavailable"].includes(result.status)) return res.status(400).json({ success: false, message: "Coupon is invalid or unavailable" });
        return res.status(500).json({ success: false, message: "Unable to validate coupon" });
      } catch (error) {
        console.error("Coupon validation failed", error?.code || error?.name || "unknown error");
        return res.status(500).json({ success: false, message: "Unable to validate coupon" });
      }
    },
  };
}

export const validateCoupon = createCouponController().validate;
