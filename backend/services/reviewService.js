import reviewModel from "../models/Review.js";
export function createReviewService(model=reviewModel){return{
 listPublic(q){return model.listPublic(q);},getPublic(id){return model.getPublic(id);},listMine(userId,page,limit){return model.listMine(userId,{limit,offset:(page-1)*limit});},create(input,userId){return model.create(input,userId);},getMine(id,userId){return model.getMine(id,userId);},updateMine(id,userId,changes){return model.updateMine(id,userId,changes);},deleteMine(id,userId){return model.deleteMine(id,userId);},listAdmin(page,limit,filters){return model.listAdmin({limit,offset:(page-1)*limit,...filters});},moderate(id,status){return model.moderate(id,status);},addHelpful(id,userId){return model.addHelpful(id,userId);},removeHelpful(id,userId){return model.removeHelpful(id,userId);},
};}
export default createReviewService();
