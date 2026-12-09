import db from "../config/database.js";
export function createNotificationModel(database=db){return{
 async create({userId,title,message,notificationType}){const [r]=await database.execute("INSERT INTO notifications (user_id,title,message,notification_type,is_read) VALUES (?,?,?,?,0)",[userId,title,message,notificationType]);return{id:r.insertId,user_id:userId,title,message,notification_type:notificationType,is_read:0};},
 async list(userId,{limit,offset,unread}){const clause=unread?" AND is_read=0":"";const [rows]=await database.execute(`SELECT id,title,message,notification_type,is_read,created_at FROM notifications WHERE user_id=?${clause} ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?`,[userId,limit,offset]);const [[c]]=await database.execute(`SELECT COUNT(*) AS total FROM notifications WHERE user_id=?${clause}`,[userId]);return{rows,total:Number(c.total)};},
 async unreadCount(userId){const [[r]]=await database.execute("SELECT COUNT(*) AS unread_count FROM notifications WHERE user_id=? AND is_read=0",[userId]);return Number(r.unread_count);},
 async markRead(id,userId){const [r]=await database.execute("UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?",[id,userId]);if(!r.affectedRows){const [found]=await database.execute("SELECT id FROM notifications WHERE id=? AND user_id=? LIMIT 1",[id,userId]);return found[0]?{id,alreadyRead:true}:null;}return{id,alreadyRead:false};},
 async markAllRead(userId){const [r]=await database.execute("UPDATE notifications SET is_read=1 WHERE user_id=? AND is_read=0",[userId]);return r.affectedRows;},
 async remove(id,userId){const [r]=await database.execute("DELETE FROM notifications WHERE id=? AND user_id=?",[id,userId]);return r.affectedRows>0;},
 async removeAll(userId){const [r]=await database.execute("DELETE FROM notifications WHERE user_id=?",[userId]);return r.affectedRows;},
};}
export default createNotificationModel();
