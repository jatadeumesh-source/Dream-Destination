import enquiryModel from "../models/TravelEnquiry.js";
const labelled=(parts)=>parts.filter(([,v])=>v!==null&&v!==undefined&&v!=="").map(([k,v])=>`${k}: ${String(v).trim()}`).join("\n");
export function createEnquiryService(model=enquiryModel){return{
 async create(input){let destinationId=input.destinationId;if(input.destination||destinationId){destinationId=await model.resolveDestination({id:destinationId,name:input.destination});if(!destinationId)throw new Error("DESTINATION_NOT_AVAILABLE");}if(input.packageId&&!await model.activePackage(input.packageId))throw new Error("PACKAGE_NOT_AVAILABLE");
  const details=labelled([["Return date",input.endDate],["Adults",input.adults],["Children",input.children],["Travellers",input.adults==null?input.travellerCount:null],["Travel type",input.travelType],["Accommodation",input.accommodation]]);const message=details?`${input.message}\n\nTravel details\n${details}`:input.message;
  return model.create({...input,destinationId,packageId:input.packageId,message});
 },listMine(userId,page,limit){return model.listMine(userId,{limit,offset:(page-1)*limit});},getMine(id,userId){return model.getMine(id,userId);},listAdmin(page,limit,status){return model.listAdmin({limit,offset:(page-1)*limit,status});},getAdmin(id){return model.getAdmin(id);},setStatus(id,status){return model.setStatus(id,status);},
};}
export default createEnquiryService();
