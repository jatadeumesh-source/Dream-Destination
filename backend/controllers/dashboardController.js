import analyticsService from "../services/analyticsService.js";
import {validateAnalyticsRange} from "../validators/analyticsValidator.js";
const fail=(op,e)=>console.error(`${op} failed`,e?.code||e?.name||"analytics_error");
export function createDashboardController(service=analyticsService){return{
 summary:async(_req,res)=>{try{return res.json(await service.summary());}catch(e){fail("Admin analytics summary",e);return res.status(500).json({success:false,message:"Unable to fetch dashboard summary"});}},
 revenue:async(req,res)=>{const p=validateAnalyticsRange(req.query,{requireRange:true,allowGroup:true});if(p.error)return res.status(400).json({success:false,message:p.error});try{return res.json(await service.revenue(p.value));}catch(e){fail("Admin revenue analytics",e);return res.status(500).json({success:false,message:"Unable to fetch revenue analytics"});}},
 bookings:async(req,res)=>{const p=validateAnalyticsRange(req.query,{requireRange:true,allowGroup:true});if(p.error)return res.status(400).json({success:false,message:p.error});try{return res.json(await service.bookings(p.value));}catch(e){fail("Admin booking analytics",e);return res.status(500).json({success:false,message:"Unable to fetch booking analytics"});}},
 packages:async(_req,res)=>{try{return res.json(await service.packages());}catch(e){fail("Admin package analytics",e);return res.status(500).json({success:false,message:"Unable to fetch package analytics"});}},
 destinations:async(_req,res)=>{try{return res.json(await service.destinations());}catch(e){fail("Admin destination analytics",e);return res.status(500).json({success:false,message:"Unable to fetch destination analytics"});}},
 customers:async(_req,res)=>{try{return res.json(await service.customers());}catch(e){fail("Admin customer analytics",e);return res.status(500).json({success:false,message:"Unable to fetch customer analytics"});}},
 enquiries:async(_req,res)=>{try{return res.json(await service.enquiries());}catch(e){fail("Admin enquiry analytics",e);return res.status(500).json({success:false,message:"Unable to fetch enquiry analytics"});}},
 reviews:async(_req,res)=>{try{return res.json(await service.reviews());}catch(e){fail("Admin review analytics",e);return res.status(500).json({success:false,message:"Unable to fetch review analytics"});}},
};}
const c=createDashboardController();export const getAdminAnalyticsSummary=c.summary;export const getAdminRevenueAnalytics=c.revenue;export const getAdminBookingAnalytics=c.bookings;export const getAdminPackageAnalytics=c.packages;export const getAdminDestinationAnalytics=c.destinations;export const getAdminCustomerAnalytics=c.customers;export const getAdminEnquiryAnalytics=c.enquiries;export const getAdminReviewAnalytics=c.reviews;
