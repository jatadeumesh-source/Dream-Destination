import wishlistService from "../services/wishlistService.js";
import { validateWishlistCheck, validateWishlistItem, parseWishlistId } from "../validators/wishlistValidator.js";

function authenticatedUserId(req, res) {
  const id = Number(req.user?.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(401).json({ success: false, message: "Authentication required" });
    return null;
  }
  return id;
}

function logWishlistFailure(operation, error) {
  // Do not log request bodies, item IDs, tokens, or database messages.
  console.error(`${operation} failed`, error?.code || error?.name || "unknown error");
}

export function createWishlistController(service = wishlistService) {
  return {
    add: async (req, res) => {
      const userId = authenticatedUserId(req, res);
      if (userId === null) return;
      const validated = validateWishlistItem(req.body);
      if (validated.error) return res.status(400).json({ success: false, message: validated.error });

      try {
        const result = await service.addItem(userId, validated.value.itemType, validated.value.itemId);
        if (result.status === "item_missing") return res.status(404).json({ success: false, message: "Destination or package not found or inactive" });
        if (result.status === "user_missing") return res.status(401).json({ success: false, message: "User account is not available" });
        if (result.status === "duplicate") return res.status(409).json({ success: false, message: "Item is already in the wishlist" });
        if (result.status !== "created" || !result.item) return res.status(500).json({ success: false, message: "Unable to add item to wishlist" });
        return res.status(201).json({ success: true, message: "Item added to wishlist", item: result.item });
      } catch (error) {
        logWishlistFailure("Add wishlist item", error);
        return res.status(500).json({ success: false, message: "Unable to add item to wishlist" });
      }
    },

    list: async (req, res) => {
      const userId = authenticatedUserId(req, res);
      if (userId === null) return;
      try {
        const items = await service.getItems(userId);
        return res.status(200).json({ success: true, items, count: items.length });
      } catch (error) {
        logWishlistFailure("Get wishlist", error);
        return res.status(500).json({ success: false, message: "Unable to fetch wishlist" });
      }
    },

    remove: async (req, res) => {
      const userId = authenticatedUserId(req, res);
      if (userId === null) return;
      const wishlistItemId = parseWishlistId(req.params?.id);
      if (!wishlistItemId) return res.status(400).json({ success: false, message: "Wishlist id must be a positive integer" });
      try {
        const deleted = await service.deleteItem(userId, wishlistItemId);
        if (!deleted) return res.status(404).json({ success: false, message: "Wishlist item not found" });
        return res.status(200).json({ success: true, message: "Wishlist item removed" });
      } catch (error) {
        logWishlistFailure("Delete wishlist item", error);
        return res.status(500).json({ success: false, message: "Unable to remove wishlist item" });
      }
    },

    check: async (req, res) => {
      const userId = authenticatedUserId(req, res);
      if (userId === null) return;
      const validated = validateWishlistCheck(req.query);
      if (validated.error) return res.status(400).json({ success: false, message: validated.error });
      try {
        const result = await service.checkItem(userId, validated.value.itemType, validated.value.itemId);
        if (result.status === "item_missing") return res.status(404).json({ success: false, message: "Destination or package not found or inactive" });
        if (result.status !== "ok") return res.status(500).json({ success: false, message: "Unable to check wishlist" });
        return res.status(200).json({ success: true, wishlisted: result.wishlisted });
      } catch (error) {
        logWishlistFailure("Check wishlist", error);
        return res.status(500).json({ success: false, message: "Unable to check wishlist" });
      }
    },
  };
}

const controller = createWishlistController();
export const addWishlistItem = controller.add;
export const getWishlist = controller.list;
export const removeWishlistItem = controller.remove;
export const checkWishlistItem = controller.check;
