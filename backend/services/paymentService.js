import paymentModel from "../models/Payment.js";
import razorpay from "../payments/razorpayService.js";
import { verifyCheckoutSignature, verifyWebhookSignature } from "../payments/paymentVerification.js";
import { createHash } from "node:crypto";
import { notifyBestEffort } from "./notificationService.js";

export function createPaymentService({model=paymentModel,gateway=razorpay,env=process.env,notify=notifyBestEffort}={}){
 const safeNotify=async(input)=>{try{await notify(input);}catch(error){console.error("Payment notification failed",error?.code||error?.name||"notification_error");}};
 return {
  async createOrder(bookingId,userId){if(!gateway.isConfigured())throw new Error("RAZORPAY_NOT_CONFIGURED");return model.createOrReuseOrder({bookingId,userId,razorpay:gateway});},
  async verify({orderId,paymentId,signature,userId}){
   const record=await model.getOwnedOrder(orderId,userId);if(!record)throw new Error("PAYMENT_NOT_FOUND");
   if(!verifyCheckoutSignature(orderId,paymentId,signature,env.RAZORPAY_KEY_SECRET))throw new Error("INVALID_SIGNATURE");
   const provider=await gateway.fetchPayment(paymentId);
   if(provider.order_id!==record.gateway_order_id||provider.currency!=="INR"||Number(provider.amount)!==Number((Number(record.amount)*100).toFixed(0)))throw new Error("PAYMENT_DETAILS_MISMATCH");
   if(provider.status==="captured"){
    const result=await model.capture({paymentId:record.id,paymentIdGateway:paymentId,amountPaise:Number(provider.amount),allowFailedReconciliation:true});
    if(!result.alreadyProcessed)await safeNotify({userId:Number(record.user_id),title:result.bookingConfirmed?"Booking payment confirmed":"Payment received",message:result.bookingConfirmed?`Payment for booking ${record.booking_code} was verified and the booking is confirmed.`:`Payment for booking ${record.booking_code} was verified. The booking still needs review.`,notificationType:"payment"});
    return result;
   }
   if(provider.status==="authorized")return model.markAuthorized(record.id,paymentId);
   if(provider.status==="failed")return model.markFailed(record.id,paymentId);
   return{captured:false,status:provider.status||"pending",bookingConfirmed:false};
  },
  async webhook(rawBody,signature,eventHeader){
   if(!env.RAZORPAY_WEBHOOK_SECRET)throw new Error("RAZORPAY_NOT_CONFIGURED");
   if(!verifyWebhookSignature(rawBody,signature,env.RAZORPAY_WEBHOOK_SECRET))throw new Error("INVALID_WEBHOOK_SIGNATURE");
   let payload;try{payload=JSON.parse(rawBody.toString("utf8"));}catch{throw new Error("INVALID_WEBHOOK_BODY");}
   const eventType=payload?.event;if(typeof eventType!=="string"||eventType.length>100)throw new Error("INVALID_WEBHOOK_BODY");
   const eventId=typeof eventHeader==="string"&&eventHeader.length<=180?eventHeader:`fallback-${createHash("sha256").update(rawBody).digest("hex")}`;
   if(eventType==="payment.captured"){
    const entity=payload?.payload?.payment?.entity;
    if(!entity?.id||!entity?.order_id)throw new Error("INVALID_WEBHOOK_BODY");
    const provider=await gateway.fetchPayment(entity.id);
    if(provider.status!=="captured")throw new Error("RAZORPAY_PAYMENT_NOT_READY");
    if(provider.id!==entity.id||provider.order_id!==entity.order_id||Number(provider.amount)!==Number(entity.amount))throw new Error("PAYMENT_DETAILS_MISMATCH");
   }
   const minimal={event:payload.event,created_at:payload.created_at,contains:payload.contains||[],payload:payload.payload};
   const result=await model.processWebhook({eventId,eventType,payload:minimal});
   if(!result.duplicate&&result.notification)await safeNotify(result.notification);
   return result;
  },
  async refund(paymentId){
   if(!gateway.isConfigured())throw new Error("RAZORPAY_NOT_CONFIGURED");const context=await model.refundContext(paymentId);if(!context)throw new Error("PAYMENT_NOT_FOUND");
   if(context.payment_status==="refunded")return{status:"processed",alreadyRefunded:true};
   if(context.payment_status!=="captured")throw new Error("PAYMENT_NOT_CAPTURED");
   if(!context.cancellation||context.cancellation.status!=="approved")throw new Error("CANCELLATION_NOT_APPROVED");
   const receipt=`cancel-${context.cancellation.id}`;
   const result=await gateway.refund(context.gateway_payment_id,{idempotencyKey:`refund-${context.cancellation.id}`,receipt});
   if(result.status==="processed"){await model.completeRefund(paymentId,context.cancellation.id);await safeNotify({userId:Number(context.user_id),title:"Booking refund processed",message:`The refund for booking ${context.booking_code} has been processed.`,notificationType:"payment"});return{status:"processed",refund_id:result.id||null};}
   if(result.status==="pending"||result.status==="created")return{status:"pending",refund_id:result.id||null};
   if(result.status==="failed")return{status:"failed",refund_id:result.id||null};
   return{status:"pending",refund_id:result.id||null};
  },
  list(userId,pagination){return model.listForUser(userId,pagination);},
  get(id,userId){return model.getForUser(id,userId);},
  listAdmin(filters){return model.listAdmin(filters);},
 };
}
export default createPaymentService();
