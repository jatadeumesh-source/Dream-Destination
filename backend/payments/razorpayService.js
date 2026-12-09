import { randomUUID } from "node:crypto";

export function paiseFromRupees(value){
 const text=String(value); if(!/^\d{1,10}(?:\.\d{1,2})?$/.test(text))throw new Error("INVALID_AMOUNT");
 const [whole,fraction=""] = text.split("."); const paise=Number(whole)*100+Number((fraction+"00").slice(0,2));
 if(!Number.isSafeInteger(paise)||paise<100)throw new Error("INVALID_AMOUNT"); return paise;
}
export function createRazorpayService({env=process.env,fetchImpl=globalThis.fetch}={}){
 const configured=()=>Boolean(typeof env.RAZORPAY_KEY_ID==="string"&&env.RAZORPAY_KEY_ID.startsWith("rzp_test_")&&env.RAZORPAY_KEY_SECRET);
 const base=()=>String(env.RAZORPAY_API_BASE_URL||"https://api.razorpay.com/v1").replace(/\/$/,"");
 async function request(path,{method="GET",body,idempotencyKey}={}){
  if(!configured())throw new Error("RAZORPAY_NOT_CONFIGURED");
  const auth=Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString("base64");
  let response; try{response=await fetchImpl(`${base()}${path}`,{method,signal:AbortSignal.timeout(10000),headers:{authorization:`Basic ${auth}`,accept:"application/json","content-type":"application/json",...(idempotencyKey?{"X-Refund-Idempotency":idempotencyKey}:{})},...(body?{body:JSON.stringify(body)}:{})});}catch(e){const err=new Error(e?.name==="TimeoutError"?"RAZORPAY_TIMEOUT":"RAZORPAY_NETWORK_ERROR");throw err;}
  let data;try{data=await response.json();}catch{data=null;}
  if(!response.ok){const err=new Error("RAZORPAY_PROVIDER_ERROR");err.status=response.status;throw err;} return data;
 }
 return {
  isConfigured:configured,
  get publicKeyId(){return env.RAZORPAY_KEY_ID||null;},
  async createOrder({amountPaise,bookingCode,bookingId}){return request("/orders",{method:"POST",body:{amount:amountPaise,currency:"INR",receipt:`${bookingCode}-${randomUUID().slice(0,8)}`,notes:{booking_id:String(bookingId),booking_code:bookingCode}}});},
  fetchPayment(paymentId){return request(`/payments/${encodeURIComponent(paymentId)}`);},
  fetchOrder(orderId){return request(`/orders/${encodeURIComponent(orderId)}`);},
  async refund(paymentId,{idempotencyKey,receipt}){return request(`/payments/${encodeURIComponent(paymentId)}/refund`,{method:"POST",idempotencyKey,body:{receipt}});},
  async fetchRefund(paymentId,receipt){const result=await request(`/payments/${encodeURIComponent(paymentId)}/refunds`);return (result.items||[]).find(x=>x.receipt===receipt)||null;},
 };
}
export default createRazorpayService();
