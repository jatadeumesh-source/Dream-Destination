import db from "../config/database.js";
import { createHash } from "node:crypto";
import { paiseFromRupees } from "../payments/razorpayService.js";

const amountText=(v)=>{const n=Number(v);if(!Number.isFinite(n))throw new Error("INVALID_AMOUNT");return n.toFixed(2);};
export function createPaymentModel(database=db){
 const ownedPayment=async(executor,paymentId,userId)=>{const [r]=await executor.execute("SELECT p.id,p.booking_id,p.gateway_order_id,p.gateway_payment_id,p.amount,p.currency,p.payment_status,b.user_id,b.booking_code,b.booking_status,b.payment_status AS booking_payment_status,b.coupon_id,b.total_amount FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.id=? AND b.user_id=? LIMIT 1",[paymentId,userId]);return r[0]||null;};
 return {
  async createOrReuseOrder({bookingId,userId,razorpay}){
   const c=await database.getConnection();try{await c.beginTransaction();
    const [br]=await c.execute("SELECT id,user_id,booking_code,total_amount,base_amount,discount_amount,booking_status,payment_status,coupon_id FROM bookings WHERE id=? AND user_id=? FOR UPDATE",[bookingId,userId]);const b=br[0];if(!b)throw new Error("BOOKING_NOT_FOUND");if(b.booking_status!=="pending"||!["unpaid","failed"].includes(b.payment_status))throw new Error("BOOKING_NOT_PAYABLE");
    const [cancel]=await c.execute("SELECT id FROM cancellation_requests WHERE booking_id=? AND status IN ('requested','approved') LIMIT 1",[bookingId]);if(cancel[0])throw new Error("CANCELLATION_BLOCKS_PAYMENT");
    if(b.coupon_id){const [cr]=await c.execute("SELECT id,status,minimum_order,usage_limit,used_count,(valid_from IS NULL OR valid_from<=CURRENT_TIMESTAMP) AS has_started,(valid_until IS NULL OR valid_until>=CURRENT_TIMESTAMP) AS has_not_expired FROM coupons WHERE id=? FOR UPDATE",[b.coupon_id]);const coupon=cr[0];if(!coupon||coupon.status!=="active"||!Number(coupon.has_started)||!Number(coupon.has_not_expired)||coupon.usage_limit!=null&&Number(coupon.used_count||0)>=Number(coupon.usage_limit)||Number(b.base_amount)<Number(coupon.minimum_order||0))throw new Error("COUPON_UNAVAILABLE");}
    const [prior]=await c.execute("SELECT id,gateway_order_id,amount,currency,payment_status FROM payments WHERE booking_id=? AND payment_status='created' ORDER BY id DESC LIMIT 1 FOR UPDATE",[bookingId]);
    if(prior[0]?.gateway_order_id){const existingOrder=await razorpay.fetchOrder(prior[0].gateway_order_id);if(existingOrder?.status==="paid")throw new Error("PAYMENT_RECONCILIATION_REQUIRED");if(["created","attempted"].includes(existingOrder?.status)&&existingOrder?.amount===paiseFromRupees(prior[0].amount)&&existingOrder.currency==="INR"){await c.commit();return{reused:true,payment_id:prior[0].id,order_id:prior[0].gateway_order_id,amount_paise:paiseFromRupees(prior[0].amount),currency:prior[0].currency,booking_code:b.booking_code};}await c.execute("UPDATE payments SET payment_status='failed' WHERE id=? AND payment_status='created'",[prior[0].id]);}
    if(b.payment_status==="failed")await c.execute("UPDATE bookings SET payment_status='unpaid' WHERE id=? AND payment_status='failed'",[bookingId]);
    const paise=paiseFromRupees(b.total_amount);const order=await razorpay.createOrder({amountPaise:paise,bookingCode:b.booking_code,bookingId:b.id});if(!order?.id||order.amount!==paise||order.currency!=="INR")throw new Error("RAZORPAY_INVALID_ORDER_RESPONSE");
    const [ins]=await c.execute("INSERT INTO payments (booking_id,gateway,gateway_order_id,amount,currency,payment_status) VALUES (?,'razorpay',?,?,'INR','created')",[bookingId,order.id,amountText(b.total_amount)]);await c.commit();return{reused:false,payment_id:ins.insertId,order_id:order.id,amount_paise:paise,currency:"INR",booking_code:b.booking_code};
   }catch(e){await c.rollback();throw e;}finally{c.release();}
  },
  async getOwnedOrder(orderId,userId){const [r]=await database.execute("SELECT p.id,p.booking_id,p.gateway_order_id,p.gateway_payment_id,p.amount,p.currency,p.payment_status,b.user_id,b.booking_code,b.booking_status,b.payment_status AS booking_payment_status,b.coupon_id,b.total_amount FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.gateway_order_id=? AND b.user_id=? LIMIT 1",[orderId,userId]);return r[0]||null;},
  async markAuthorized(paymentId,paymentIdGateway){const c=await database.getConnection();try{await c.beginTransaction();const [r]=await c.execute("SELECT id,payment_status FROM payments WHERE id=? FOR UPDATE",[paymentId]);if(!r[0])throw new Error("PAYMENT_NOT_FOUND");if(r[0].payment_status==="captured"||r[0].payment_status==="refunded"){await c.commit();return{status:r[0].payment_status};}await c.execute("UPDATE payments SET gateway_payment_id=?,payment_status='authorized' WHERE id=? AND payment_status='created'",[paymentIdGateway,paymentId]);await c.commit();return{status:"authorized"};}catch(e){await c.rollback();throw e;}finally{c.release();}},
  async markFailed(paymentId,paymentIdGateway=null){const c=await database.getConnection();try{await c.beginTransaction();const [r]=await c.execute("SELECT payment_status,booking_id FROM payments WHERE id=? FOR UPDATE",[paymentId]);if(!r[0])throw new Error("PAYMENT_NOT_FOUND");if(["captured","refunded"].includes(r[0].payment_status)){await c.commit();return{status:r[0].payment_status};}await c.execute("UPDATE payments SET gateway_payment_id=COALESCE(gateway_payment_id,?),payment_status='failed' WHERE id=? AND payment_status IN ('created','authorized')",[paymentIdGateway,paymentId]);await c.execute("UPDATE bookings SET payment_status='failed' WHERE id=? AND payment_status='unpaid'",[r[0].booking_id]);await c.commit();return{status:"failed"};}catch(e){await c.rollback();throw e;}finally{c.release();}},
  async capture({paymentId,paymentIdGateway,amountPaise,allowFailedReconciliation=false}){const c=await database.getConnection();try{await c.beginTransaction();const [r]=await c.execute("SELECT p.id,p.booking_id,p.gateway_order_id,p.gateway_payment_id,p.amount,p.currency,p.payment_status,b.booking_code,b.booking_status,b.payment_status AS booking_payment_status,b.coupon_id FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.id=? FOR UPDATE",[paymentId]);const p=r[0];if(!p)throw new Error("PAYMENT_NOT_FOUND");if(p.payment_status==="captured"&&p.booking_payment_status==="paid"){await c.commit();return{captured:true,alreadyProcessed:true,bookingConfirmed:p.booking_status==="confirmed"};}if(p.payment_status==="refunded"||p.payment_status==="failed"&&!allowFailedReconciliation)throw new Error("PAYMENT_TERMINAL_STATE");if(paiseFromRupees(p.amount)!==amountPaise)throw new Error("PAYMENT_AMOUNT_MISMATCH");
    const [bookingRows]=await c.execute("SELECT id,booking_status,payment_status FROM bookings WHERE id=? FOR UPDATE",[p.booking_id]);const booking=bookingRows[0];const [priorCaptures]=await c.execute("SELECT id FROM payments WHERE booking_id=? AND payment_status='captured' AND id<>? LIMIT 1 FOR UPDATE",[p.booking_id,paymentId]);
    let couponValid=true;if(p.coupon_id&&!priorCaptures[0]){const [cr]=await c.execute("SELECT id,status,usage_limit,used_count,(valid_from IS NULL OR valid_from<=CURRENT_TIMESTAMP) AS has_started,(valid_until IS NULL OR valid_until>=CURRENT_TIMESTAMP) AS has_not_expired FROM coupons WHERE id=? FOR UPDATE",[p.coupon_id]);const coupon=cr[0];couponValid=Boolean(coupon&&coupon.status==="active"&&Number(coupon.has_started)&&Number(coupon.has_not_expired)&&(coupon.usage_limit==null||Number(coupon.used_count||0)<Number(coupon.usage_limit)));if(couponValid){const [u]=await c.execute("UPDATE coupons SET used_count=COALESCE(used_count,0)+1 WHERE id=? AND status='active' AND (usage_limit IS NULL OR COALESCE(used_count,0)<usage_limit) AND (valid_from IS NULL OR valid_from<=CURRENT_TIMESTAMP) AND (valid_until IS NULL OR valid_until>=CURRENT_TIMESTAMP)",[p.coupon_id]);couponValid=u.affectedRows===1;}}
    await c.execute(`UPDATE payments SET gateway_payment_id=?,payment_status='captured',paid_at=COALESCE(paid_at,CURRENT_TIMESTAMP) WHERE id=? AND payment_status IN ('created','authorized'${allowFailedReconciliation?",'failed'":""})`,[paymentIdGateway,paymentId]);
    const [cancel]=await c.execute("SELECT id FROM cancellation_requests WHERE booking_id=? AND status IN ('requested','approved') LIMIT 1 FOR UPDATE",[p.booking_id]);
    await c.execute("UPDATE bookings SET payment_status='paid',booking_status=CASE WHEN ? AND booking_status='pending' THEN 'confirmed' ELSE booking_status END WHERE id=? AND payment_status IN ('unpaid','failed')",[couponValid&&!cancel[0]&&!priorCaptures[0],p.booking_id]);await c.commit();return{captured:true,alreadyProcessed:false,bookingConfirmed:couponValid&&!cancel[0]&&!priorCaptures[0]||booking?.booking_status==="confirmed",manualReconciliation:!couponValid||Boolean(cancel[0])||Boolean(priorCaptures[0])};
   }catch(e){await c.rollback();throw e;}finally{c.release();}},
  async listForUser(userId,{limit,offset}){return database.execute("SELECT p.id,p.booking_id,p.gateway_order_id,p.amount,p.currency,p.payment_status,p.payment_method,p.paid_at,p.created_at,b.booking_code,b.package_name_snapshot AS package_name,b.booking_status FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE b.user_id=? ORDER BY p.created_at DESC,p.id DESC LIMIT ? OFFSET ?",[userId,limit,offset]);},
  async getForUser(id,userId){const [r]=await database.execute("SELECT p.id,p.booking_id,p.gateway_order_id,p.gateway_payment_id,p.amount,p.currency,p.payment_status,p.payment_method,p.paid_at,p.created_at,b.booking_code,b.package_name_snapshot AS package_name,b.booking_status,b.payment_status AS booking_payment_status FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.id=? AND b.user_id=? LIMIT 1",[id,userId]);return r[0]||null;},
  async listAdmin({limit,offset,paymentStatus,bookingCode}){const clauses=[],params=[];if(paymentStatus){clauses.push("p.payment_status=?");params.push(paymentStatus);}if(bookingCode){clauses.push("b.booking_code=?");params.push(bookingCode);}return database.execute(`SELECT p.id,p.booking_id,p.gateway_order_id,p.gateway_payment_id,p.amount,p.currency,p.payment_status,p.payment_method,p.paid_at,p.created_at,b.booking_code,b.user_id,b.booking_status,u.full_name,u.email FROM payments p JOIN bookings b ON b.id=p.booking_id JOIN users u ON u.id=b.user_id ${clauses.length?`WHERE ${clauses.join(" AND ")}`:""} ORDER BY p.created_at DESC,p.id DESC LIMIT ? OFFSET ?`,[...params,limit,offset]);},
  async processWebhook({eventId,eventType,payload}) {
    const c=await database.getConnection();
    let notification=null;
    try {
      await c.beginTransaction();
      try {
        const safePayload={event:eventType,created_at:payload?.created_at||null,payment_id:payload?.payload?.payment?.entity?.id||null,order_id:payload?.payload?.payment?.entity?.order_id||null,refund_id:payload?.payload?.refund?.entity?.id||null};
        await c.execute("INSERT INTO payment_webhook_events (gateway_event_id,event_type,payload,processed) VALUES (?,?,?,0)",[eventId,eventType,JSON.stringify(safePayload)]);
      } catch(e) {
        if(e.code==="ER_DUP_ENTRY"){await c.rollback();return{duplicate:true};}
        throw e;
      }
      const entity=payload?.payload?.payment?.entity;
      const refund=payload?.payload?.refund?.entity;
      if(eventType==="payment.captured"&&entity?.order_id&&entity?.id) {
        const [rows]=await c.execute("SELECT p.id,p.amount,p.payment_status,b.id AS booking_id,b.user_id,b.booking_code,b.coupon_id,b.booking_status FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.gateway_order_id=? FOR UPDATE",[entity.order_id]);
        const p=rows[0];
        if(p) {
          if(paiseFromRupees(p.amount)!==Number(entity.amount))throw new Error("PAYMENT_AMOUNT_MISMATCH");
          if(!["captured","refunded"].includes(p.payment_status)) {
            await c.execute("SELECT id FROM bookings WHERE id=? FOR UPDATE",[p.booking_id]);
            const [priorCaptures]=await c.execute("SELECT id FROM payments WHERE booking_id=? AND payment_status='captured' AND id<>? LIMIT 1 FOR UPDATE",[p.booking_id,p.id]);
            let couponOk=true;
            if(p.coupon_id&&!priorCaptures[0]) {
              const [cr]=await c.execute("SELECT id,status,usage_limit,used_count,(valid_from IS NULL OR valid_from<=CURRENT_TIMESTAMP) AS has_started,(valid_until IS NULL OR valid_until>=CURRENT_TIMESTAMP) AS has_not_expired FROM coupons WHERE id=? FOR UPDATE",[p.coupon_id]);
              const coupon=cr[0];
              couponOk=Boolean(coupon&&coupon.status==="active"&&Number(coupon.has_started)&&Number(coupon.has_not_expired)&&(coupon.usage_limit==null||Number(coupon.used_count||0)<Number(coupon.usage_limit)));
              if(couponOk) {
                const [u]=await c.execute("UPDATE coupons SET used_count=COALESCE(used_count,0)+1 WHERE id=? AND status='active' AND (usage_limit IS NULL OR COALESCE(used_count,0)<usage_limit) AND (valid_from IS NULL OR valid_from<=CURRENT_TIMESTAMP) AND (valid_until IS NULL OR valid_until>=CURRENT_TIMESTAMP)",[p.coupon_id]);
                couponOk=u.affectedRows===1;
              }
            }
            const [cancel]=await c.execute("SELECT id FROM cancellation_requests WHERE booking_id=? AND status IN ('requested','approved') LIMIT 1 FOR UPDATE",[p.booking_id]);
            const [captured]=await c.execute("UPDATE payments SET gateway_payment_id=?,payment_status='captured',paid_at=COALESCE(paid_at,CURRENT_TIMESTAMP) WHERE id=? AND payment_status IN ('created','authorized','failed')",[entity.id,p.id]);
            await c.execute("UPDATE bookings SET payment_status='paid',booking_status=CASE WHEN ? AND booking_status='pending' THEN 'confirmed' ELSE booking_status END WHERE id=? AND payment_status IN ('unpaid','failed')",[couponOk&&!cancel[0]&&!priorCaptures[0],p.booking_id]);
            if(captured.affectedRows===1){const confirmed=Boolean((couponOk&&!cancel[0]&&!priorCaptures[0])||p.booking_status==='confirmed');notification={userId:Number(p.user_id),title:confirmed?"Booking payment confirmed":"Payment received",message:confirmed?`Payment for booking ${p.booking_code} was verified and the booking is confirmed.`:`Payment for booking ${p.booking_code} was verified. The booking still needs review.`,notificationType:"payment"};}
          }
        }
      } else if(eventType==="payment.authorized"&&entity?.order_id&&entity?.id) {
        const [rows]=await c.execute("SELECT id,payment_status FROM payments WHERE gateway_order_id=? FOR UPDATE",[entity.order_id]);
        if(rows[0]?.payment_status==="created")await c.execute("UPDATE payments SET gateway_payment_id=?,payment_status='authorized' WHERE id=? AND payment_status='created'",[entity.id,rows[0].id]);
      } else if(eventType==="payment.failed"&&entity?.order_id) {
        const [rows]=await c.execute("SELECT id,payment_status,booking_id FROM payments WHERE gateway_order_id=? FOR UPDATE",[entity.order_id]);
        const p=rows[0];
        if(p&&!['captured','refunded'].includes(p.payment_status)) {
          await c.execute("UPDATE payments SET gateway_payment_id=COALESCE(gateway_payment_id,?),payment_status='failed' WHERE id=? AND payment_status IN ('created','authorized')",[entity.id||null,p.id]);
          await c.execute("UPDATE bookings SET payment_status='failed' WHERE id=? AND payment_status='unpaid'",[p.booking_id]);
        }
      } else if(eventType==="refund.processed"&&refund?.payment_id) {
        const [rows]=await c.execute("SELECT p.id,p.booking_id,p.amount,b.user_id,b.booking_code FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.gateway_payment_id=? AND p.payment_status='captured' FOR UPDATE",[refund.payment_id]);
        const p=rows[0];
        if(p&&Number(refund.amount)===paiseFromRupees(p.amount)) {
          const [approved]=await c.execute("SELECT id FROM cancellation_requests WHERE booking_id=? AND status='approved' ORDER BY id DESC LIMIT 1 FOR UPDATE",[p.booking_id]);
          if(approved[0]) {
            const [refunded]=await c.execute("UPDATE payments SET payment_status='refunded' WHERE id=? AND payment_status='captured'",[p.id]);
            await c.execute("UPDATE bookings SET payment_status='refunded',booking_status='cancelled' WHERE id=? AND payment_status='paid'",[p.booking_id]);
            await c.execute("UPDATE cancellation_requests SET status='completed' WHERE id=? AND status='approved'",[approved[0].id]);
            if(refunded.affectedRows===1)notification={userId:Number(p.user_id),title:"Booking refund processed",message:`The refund for booking ${p.booking_code} has been processed.`,notificationType:"payment"};
          }
        }
      }
      await c.execute("UPDATE payment_webhook_events SET processed=1 WHERE gateway_event_id=?",[eventId]);
      await c.commit();
      return{duplicate:false,notification};
    } catch(e) {
      await c.rollback();
      throw e;
    } finally {c.release();}
  },
  async refundContext(paymentId){const [r]=await database.execute("SELECT p.id,p.booking_id,p.gateway_payment_id,p.amount,p.payment_status,b.user_id,b.booking_code,b.booking_status,b.payment_status AS booking_payment_status FROM payments p JOIN bookings b ON b.id=p.booking_id WHERE p.id=? LIMIT 1",[paymentId]);if(!r[0])return null;const [cr]=await database.execute("SELECT id,status FROM cancellation_requests WHERE booking_id=? AND status IN ('approved','completed') ORDER BY id DESC LIMIT 1",[r[0].booking_id]);return{...r[0],cancellation:cr[0]||null};},
  async completeRefund(paymentId,cancellationId){const c=await database.getConnection();try{await c.beginTransaction();const [r]=await c.execute("SELECT id,booking_id,payment_status FROM payments WHERE id=? FOR UPDATE",[paymentId]);if(!r[0])throw new Error("PAYMENT_NOT_FOUND");if(r[0].payment_status==="refunded"){await c.commit();return true;}if(r[0].payment_status!=="captured")throw new Error("PAYMENT_NOT_CAPTURED");const [b]=await c.execute("SELECT payment_status FROM bookings WHERE id=? FOR UPDATE",[r[0].booking_id]);if(b[0]?.payment_status!=="paid")throw new Error("BOOKING_NOT_PAID");await c.execute("UPDATE payments SET payment_status='refunded' WHERE id=? AND payment_status='captured'",[paymentId]);await c.execute("UPDATE bookings SET payment_status='refunded',booking_status='cancelled' WHERE id=? AND payment_status='paid'",[r[0].booking_id]);await c.execute("UPDATE cancellation_requests SET status='completed' WHERE id=? AND booking_id=? AND status='approved'",[cancellationId,r[0].booking_id]);await c.commit();return true;}catch(e){await c.rollback();throw e;}finally{c.release();}},
 };
}
const paymentModel=createPaymentModel();export default paymentModel;
