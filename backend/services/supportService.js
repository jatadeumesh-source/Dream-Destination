import supportModel from "../models/SupportTicket.js";
export function createSupportService(model=supportModel){return{
 create(userId,input){return model.create(userId,input);},listMine(userId,page,limit){return model.listMine(userId,{limit,offset:(page-1)*limit});},getMine(id,userId){return model.getMine(id,userId);},listAdmin(page,limit,status){return model.listAdmin({limit,offset:(page-1)*limit,status});},getAdmin(id){return model.getAdmin(id);},messages(id,opts){return model.messages(id,opts);},addMessage(id,senderId,message,opts){return model.addMessage(id,senderId,message,opts);},setStatus(id,status){return model.setStatus(id,status);},
};}
export default createSupportService();
