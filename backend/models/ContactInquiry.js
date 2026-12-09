import db from "../config/database.js";
export function createContactInquiryModel(database=db){return{
 async create(input){const [r]=await database.execute("INSERT INTO contact_inquiries (name,email,phone,subject,message,status) VALUES (?,?,?,?,?,'new')",[input.name,input.email,input.phone,input.subject,input.message]);return{id:r.insertId,...input,status:"new"};},
 async list({limit,offset,status}){const where=status?"WHERE status=?":"";const params=status?[status]:[];const [rows]=await database.execute(`SELECT id,name,email,subject,status,created_at FROM contact_inquiries ${where} ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?`,[...params,limit,offset]);const [[count]]=await database.execute(`SELECT COUNT(*) AS total FROM contact_inquiries ${where}`,params);return{rows,total:Number(count.total)};},
 async get(id){const [rows]=await database.execute("SELECT id,name,email,phone,subject,message,status,created_at FROM contact_inquiries WHERE id=? LIMIT 1",[id]);return rows[0]||null;},
 async setStatus(id,status){const [r]=await database.execute("UPDATE contact_inquiries SET status=? WHERE id=?",[status,id]);return r.affectedRows>0;},
};}
export default createContactInquiryModel();
