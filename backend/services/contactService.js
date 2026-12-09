import contactModel from "../models/ContactInquiry.js";
export function createContactService(model=contactModel){return{create(input){return model.create(input);},list(filters){return model.list(filters);},get(id){return model.get(id);},setStatus(id,status){return model.setStatus(id,status);}};}
export default createContactService();
