import rateLimit from "express-rate-limit";

function createAuthLimiter({ windowMs, limit, message }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });
}

export const loginLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many login attempts. Please try again later.",
});

export const registrationLimiter = createAuthLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many registration attempts. Please try again later.",
});

export const passwordResetRequestLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many password reset requests. Please try again later.",
});

export const passwordResetLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many password reset attempts. Please try again later.",
});

export const emailVerificationLimiter = createAuthLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many email verification attempts. Please try again later.",
});

export const resendVerificationLimiter = createAuthLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  message: "Too many verification requests. Please try again later.",
});

export function createAiLimiter({ windowMs, limit, message }) {
  const limiter = rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => `ai-user:${req.user?.id ?? "unauthenticated"}`,
    message: { success: false, message },
  });
  return function aiRateLimit(req, res, next) {
    return limiter(req, res, next);
  };
}

export const aiGenerationLimiter = createAiLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  message: "Too many AI itinerary requests. Please try again later.",
});

export const aiChatLimiter = createAiLimiter({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  message: "Too many AI chat messages. Please try again later.",
});

export const aiReadLimiter = createAiLimiter({
  windowMs: 60 * 1000,
  limit: 120,
  message: "Too many AI history requests. Please try again later.",
});

export const itineraryWriteLimiter = createAiLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: "Too many itinerary changes. Please try again later.",
});

function createTravelToolsLimiter({ limit, message }) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });
}

export const travelWeatherLimiter = createTravelToolsLimiter({ limit: 30, message: "Too many weather requests. Please try again later." });
export const travelCurrencyLimiter = createTravelToolsLimiter({ limit: 60, message: "Too many currency requests. Please try again later." });
export const travelLocalTimeLimiter = createTravelToolsLimiter({ limit: 120, message: "Too many local time requests. Please try again later." });
export const travelDistanceLimiter = createTravelToolsLimiter({ limit: 60, message: "Too many distance requests. Please try again later." });
export const travelRouteLimiter = createTravelToolsLimiter({ limit: 10, message: "Too many route requests. Please try again later." });

export const paymentOrderLimiter = createTravelToolsLimiter({ limit: 10, message: "Too many payment order requests. Please try again later." });
export const paymentVerifyLimiter = createTravelToolsLimiter({ limit: 20, message: "Too many payment verification requests. Please try again later." });
export const paymentRefundLimiter = createTravelToolsLimiter({ limit: 5, message: "Too many refund requests. Please try again later." });
export const paymentWebhookLimiter = createTravelToolsLimiter({ limit: 120, message: "Too many payment webhook requests. Please try again later." });

export const contactSubmissionLimiter = createTravelToolsLimiter({ limit: 5, message: "Too many contact submissions. Please try again later." });
export const enquirySubmissionLimiter = createTravelToolsLimiter({ limit: 10, message: "Too many travel enquiry submissions. Please try again later." });
export const supportWriteLimiter = createTravelToolsLimiter({ limit: 20, message: "Too many support requests. Please try again later." });
export const adminContactSubmissionLimiter = createTravelToolsLimiter({ limit: 60, message: "Too many administrative changes. Please try again later." });
export const reviewWriteLimiter = createTravelToolsLimiter({ limit: 10, message: "Too many review requests. Please try again later." });
export const communityWriteLimiter = createTravelToolsLimiter({ limit: 30, message: "Too many community requests. Please try again later." });
export const notificationWriteLimiter = createTravelToolsLimiter({ limit: 60, message: "Too many notification changes. Please try again later." });
