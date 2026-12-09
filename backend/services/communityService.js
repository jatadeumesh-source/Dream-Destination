import communityModel from "../models/Community.js";
export function createCommunityService(model=communityModel){return{
 list(q){return model.list({...q,status:"approved"});},listAdmin(page,limit,filters){return model.listAdmin({limit,offset:(page-1)*limit,...filters});},get(id,opts){return model.get(id,opts);},create(userId,input){return model.create(userId,input);},update(id,userId,input){return model.updateMine(id,userId,input);},remove(id,userId){return model.deleteMine(id,userId);},comments(id,page,limit,opts){return model.comments(id,{limit,offset:(page-1)*limit,...opts});},addComment(id,userId,text){return model.addComment(id,userId,text);},deleteComment(id,userId){return model.deleteComment(id,userId);},like(id,userId){return model.like(id,userId);},unlike(id,userId){return model.unlike(id,userId);},moderate(id,status){return model.moderate(id,status);},
};}
export default createCommunityService();
