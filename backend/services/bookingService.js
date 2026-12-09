import bookingModel from "../models/Booking.js";

export function createBookingService(model=bookingModel) {
 return {
  create(input,userId){return model.createPending(input,userId);},
  list(userId,page,limit){return model.listForUser(userId,{limit,offset:(page-1)*limit});},
  get(id,userId){return model.getById(id,userId);},
  track(code,userId){return model.getByCode(code,userId);},
  updateTravellers(id,userId,travellers){return model.updateTravellers(id,userId,travellers);},
  cancel(id,userId,reason){return model.requestCancellation(id,userId,reason);},
  cancellations(id,userId){return model.listCancellations(id,userId);},
  listAdmin(page,limit){return model.listAdmin({limit,offset:(page-1)*limit});},
  decideCancellation(id,status){return model.decideCancellation(id,status);},
  cancellationOwner(id){return model.cancellationOwner(id);},
 };
}
export default createBookingService();
