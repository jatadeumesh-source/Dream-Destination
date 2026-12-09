import { randomBytes } from "node:crypto";
import db from "../config/database.js";

const money = (cents) => (cents / 100).toFixed(2);
export function createBookingModel(database = db) {
  return {
    async createPending(input, userId) {
      const connection = await database.getConnection();
      try {
        await connection.beginTransaction();
        const [packages] = await connection.execute("SELECT id,name,price_per_person,max_people FROM packages WHERE id=? AND status='active' FOR UPDATE", [input.packageId]);
        const pkg = packages[0];
        if (!pkg) throw new Error("PACKAGE_NOT_AVAILABLE");
        if (pkg.max_people != null && input.travellerCount > Number(pkg.max_people)) throw new Error("PACKAGE_CAPACITY_EXCEEDED");
        const unitCents = Math.round(Number(pkg.price_per_person) * 100);
        const baseCents = unitCents * input.travellerCount;
        if (!Number.isSafeInteger(baseCents) || baseCents <= 0) throw new Error("BOOKING_AMOUNT_INVALID");
        let couponId = null; let discountCents = 0;
        if (input.couponCode) {
          const [coupons] = await connection.execute(`SELECT id,status,discount_type,discount_value,minimum_order,maximum_discount,usage_limit,used_count,
            (valid_from IS NULL OR valid_from<=CURRENT_TIMESTAMP) AS has_started,(valid_until IS NULL OR valid_until>=CURRENT_TIMESTAMP) AS has_not_expired
            FROM coupons WHERE code=? FOR UPDATE`, [input.couponCode]);
          const coupon = coupons[0];
          if (!coupon || coupon.status !== "active" || !Number(coupon.has_started) || !Number(coupon.has_not_expired)) throw new Error("COUPON_UNAVAILABLE");
          if (coupon.usage_limit != null && Number(coupon.used_count || 0) >= Number(coupon.usage_limit)) throw new Error("COUPON_USAGE_LIMIT");
          if (baseCents < Math.round(Number(coupon.minimum_order || 0) * 100)) throw new Error("COUPON_MINIMUM_ORDER");
          const raw = coupon.discount_type === "percentage" ? Math.round(baseCents * Number(coupon.discount_value) / 100) : Math.round(Number(coupon.discount_value) * 100);
          discountCents = Math.max(0, Math.min(baseCents, coupon.maximum_discount == null ? raw : Math.min(raw, Math.round(Number(coupon.maximum_discount) * 100))));
          couponId = coupon.id;
        }
        const totalCents = baseCents - discountCents;
        const bookingCode = `DD${Date.now().toString(36).toUpperCase()}${randomBytes(10).toString("hex").toUpperCase()}`;
        const [insert] = await connection.execute(`INSERT INTO bookings
          (booking_code,user_id,package_id,coupon_id,booking_type,package_name_snapshot,travel_date,return_date,traveller_count,base_amount,discount_amount,tax_amount,total_amount,booking_status,payment_status)
          VALUES (?,?,?,?,'package',?,?,?,?,?,?,0.00,?,'pending','unpaid')`,
          [bookingCode,userId,pkg.id,couponId,pkg.name,input.travelDate,input.returnDate,input.travellerCount,money(baseCents),money(discountCents),money(totalCents)]);
        for (const t of input.travellers) await connection.execute("INSERT INTO booking_travellers (booking_id,full_name,age,gender,traveller_type) VALUES (?,?,?,?,?)", [insert.insertId,t.full_name,t.age,t.gender,t.traveller_type]);
        await connection.commit();
        return { id: insert.insertId, booking_code: bookingCode, package_id: pkg.id, package_name: pkg.name, travel_date: input.travelDate, return_date: input.returnDate, traveller_count: input.travellerCount, base_amount: money(baseCents), discount_amount: money(discountCents), tax_amount: "0.00", total_amount: money(totalCents), booking_status: "pending", payment_status: "unpaid", coupon_id: couponId, coupon_usage: "not_reserved", travellers: input.travellers };
      } catch (error) { await connection.rollback(); throw error; }
      finally { connection.release(); }
    },
    async listForUser(userId,{limit,offset}) { return database.execute("SELECT id,booking_code,package_id,package_name_snapshot AS package_name,travel_date,return_date,traveller_count,base_amount,discount_amount,tax_amount,total_amount,booking_status,payment_status,created_at FROM bookings WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?",[userId,limit,offset]); },
    async getById(id,userId) {
      const [rows]=await database.execute("SELECT b.id,b.booking_code,b.user_id,b.package_id,b.package_name_snapshot AS package_name,b.travel_date,b.return_date,b.traveller_count,b.base_amount,b.discount_amount,b.tax_amount,b.total_amount,b.booking_status,b.payment_status,b.created_at,p.package_image FROM bookings b LEFT JOIN packages p ON p.id=b.package_id WHERE b.id=? AND b.user_id=? LIMIT 1",[id,userId]);
      if (!rows[0]) return null;
      const [travellers]=await database.execute("SELECT id,full_name,age,gender,traveller_type FROM booking_travellers WHERE booking_id=? ORDER BY id",[id]);
      return {...rows[0],travellers};
    },
    async getByCode(code,userId) { const [rows]=await database.execute("SELECT id FROM bookings WHERE booking_code=? AND user_id=? LIMIT 1",[code,userId]); return rows[0] ? this.getById(rows[0].id,userId) : null; },
    async updateTravellers(id,userId,travellers) {
      const c=await database.getConnection();
      try { await c.beginTransaction(); const [rows]=await c.execute("SELECT id,traveller_count,booking_status,payment_status FROM bookings WHERE id=? AND user_id=? FOR UPDATE",[id,userId]); const b=rows[0];
        if(!b) throw new Error("BOOKING_NOT_FOUND"); if(b.booking_status!=="pending"||b.payment_status!=="unpaid") throw new Error("BOOKING_NOT_EDITABLE"); if(Number(b.traveller_count)!==travellers.length) throw new Error("TRAVELLER_COUNT_MISMATCH");
        const [existing]=await c.execute("SELECT traveller_type,COUNT(*) AS count FROM booking_travellers WHERE booking_id=? GROUP BY traveller_type",[id]);
        const priorTypes=Object.fromEntries(existing.map((row)=>[row.traveller_type,Number(row.count)]));
        const nextTypes=travellers.reduce((counts,t)=>({...counts,[t.traveller_type]:(counts[t.traveller_type]||0)+1}),{});
        if((priorTypes.adult||0)!==(nextTypes.adult||0)||(priorTypes.child||0)!==(nextTypes.child||0)) throw new Error("TRAVELLER_TYPE_MISMATCH");
        await c.execute("DELETE FROM booking_travellers WHERE booking_id=?",[id]); for(const t of travellers) await c.execute("INSERT INTO booking_travellers (booking_id,full_name,age,gender,traveller_type) VALUES (?,?,?,?,?)",[id,t.full_name,t.age,t.gender,t.traveller_type]); await c.commit(); return true;
      } catch(e){await c.rollback();throw e;} finally{c.release();}
    },
    async requestCancellation(id,userId,reason) {
      const c=await database.getConnection();
      try { await c.beginTransaction(); const [rows]=await c.execute("SELECT id,booking_status FROM bookings WHERE id=? AND user_id=? FOR UPDATE",[id,userId]); if(!rows[0]) throw new Error("BOOKING_NOT_FOUND"); if(["cancelled","completed"].includes(rows[0].booking_status)) throw new Error("CANCELLATION_NOT_ALLOWED");
        const [old]=await c.execute("SELECT id FROM cancellation_requests WHERE booking_id=? AND user_id=? AND status='requested' LIMIT 1",[id,userId]); if(old[0]) throw new Error("CANCELLATION_ALREADY_REQUESTED");
        const [insert]=await c.execute("INSERT INTO cancellation_requests (booking_id,user_id,reason,status) VALUES (?,?,?,'requested')",[id,userId,reason]); await c.commit(); return {id:insert.insertId,booking_id:id,reason,refund_amount:"0.00",status:"requested"};
      } catch(e){await c.rollback();throw e;} finally{c.release();}
    },
    async listCancellations(id,userId) {
      const [owned]=await database.execute("SELECT id FROM bookings WHERE id=? AND user_id=? LIMIT 1",[id,userId]);
      if(!owned[0]) return null;
      const [rows]=await database.execute("SELECT id,booking_id,reason,refund_amount,status,created_at FROM cancellation_requests WHERE booking_id=? AND user_id=? ORDER BY created_at DESC,id DESC",[id,userId]);
      return rows;
    },
    async listAdmin({limit,offset}) { return database.execute("SELECT id,booking_code,user_id,package_id,package_name_snapshot AS package_name,travel_date,return_date,traveller_count,total_amount,booking_status,payment_status,created_at FROM bookings ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?",[limit,offset]); },
    async decideCancellation(id,status) { const [r]=await database.execute("UPDATE cancellation_requests SET status=? WHERE id=? AND status='requested'",[status,id]); return r.affectedRows>0; },
    async cancellationOwner(id) { const [r]=await database.execute("SELECT cr.id,cr.user_id,cr.booking_id,b.booking_code FROM cancellation_requests cr JOIN bookings b ON b.id=cr.booking_id WHERE cr.id=? AND cr.status='requested' LIMIT 1",[id]); return r[0]||null; },
  };
}
const bookingModel=createBookingModel(); export default bookingModel;
