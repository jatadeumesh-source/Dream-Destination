
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Layout
import PublicLayout from "../components/layout/PublicLayout.jsx";
import UserLayout from "../components/layout/UserLayout.jsx";

// Common
import ScrollToTop from "../components/common/ScrollToTop.jsx";

// Public Pages
import Home from "../pages/public/Home.jsx";
import ExploreIndia from "../pages/public/ExploreIndia.jsx";
import Destinations from "../pages/public/Destinations.jsx";
import DestinationDetails from "../pages/public/DestinationDetails.jsx";
import TourPackages from "../pages/public/TourPackages.jsx";
import PackageDetails from "../pages/public/PackageDetails.jsx";
import SearchResults from "../pages/public/SearchResults.jsx";
import Offers from "../pages/public/Offers.jsx";
import AboutUs from "../pages/public/AboutUs.jsx";
import ContactUs from "../pages/public/ContactUs.jsx";
import FAQ from "../pages/public/FAQ.jsx";
import Gallery from "../pages/public/Gallery.jsx";
import Testimonials from "../pages/public/Testimonials.jsx";
import TravelBlog from "../pages/public/TravelBlog.jsx";
import WhyChooseUs from "../pages/public/WhyChooseUs.jsx";
import TravelEnquiry from "../pages/public/TravelEnquiry.jsx";

// Booking and demo payment pages
import BookingRequest from "../pages/booking/BookingRequest.jsx";
import BookingCheckout from "../pages/booking/BookingCheckout.jsx";
import Payment from "../pages/booking/Payment.jsx";
import PaymentResult from "../pages/booking/PaymentResult.jsx";
import BookingConfirmation from "../pages/booking/BookingConfirmation.jsx";
import BookingSuccess from "../pages/booking/BookingSuccess.jsx";
import BookingCancelled from "../pages/booking/BookingCancelled.jsx";
import BookingTracking from "../pages/booking/BookingTracking.jsx";

// Authentication Pages
import Register from "../pages/auth/Register.jsx";
import Login from "../pages/auth/Login.jsx";
import ForgotPassword from "../pages/auth/ForgotPassword.jsx";
import ResetPassword from "../pages/auth/ResetPassword.jsx";
import VerifyOTP from "../pages/auth/VerifyOTP.jsx";

// User Pages
import UserDashboard from "../pages/user/UserDashboard.jsx";
import Profile from "../pages/user/Profile.jsx";
import EditProfile from "../pages/user/EditProfile.jsx";
import ChangePassword from "../pages/user/ChangePassword.jsx";
import Wishlist from "../pages/user/Wishlist.jsx";
import MyTrips from "../pages/user/MyTrips.jsx";
import MyBookings from "../pages/user/MyBookings.jsx";
import BookingDetails from "../pages/user/BookingDetails.jsx";
import MyEnquiries from "../pages/user/MyEnquiries.jsx";
import Notifications from "../pages/user/Notifications.jsx";
import MyReviews from "../pages/user/MyReviews.jsx";
import UserSavedItineraries from "../pages/user/SavedItineraries.jsx";
import TravelPreferences from "../pages/user/TravelPreferences.jsx";
import AccountSettings from "../pages/user/AccountSettings.jsx";

// AI Pages
import AITripPlanner from "../pages/ai/AITripPlanner.jsx";
import TravelAssistant from "../pages/ai/TravelAssistant.jsx";
import EditItinerary from "../pages/ai/EditItinerary.jsx";
import AISavedItineraries from "../pages/ai/SavedItineraries.jsx";
import TripPlannerResults from "../pages/ai/TripPlannerResults.jsx";

// Tools Page
import TravelTools from "../pages/tools/TravelTools.jsx";
import Weather from "../pages/tools/Weather.jsx";
import CurrencyConverter from "../pages/tools/CurrencyConverter.jsx";
import LocalTime from "../pages/tools/LocalTime.jsx";
import RoutePlanner from "../pages/tools/RoutePlanner.jsx";
import DistanceCalculator from "../pages/tools/DistanceCalculator.jsx";
import TravelChecklist from "../pages/tools/TravelChecklist.jsx";

// System Pages
import NotFound from "../pages/system/NotFound.jsx";


export default function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>

        {/* PUBLIC WEBSITE LAYOUT */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />

          <Route path="/explore-india" element={<ExploreIndia />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destination/:slug" element={<DestinationDetails />} />

          <Route path="/tour-packages" element={<TourPackages />} />
          <Route path="/tour-package/:slug" element={<PackageDetails />} />

          <Route path="/search" element={<SearchResults />} />
          <Route path="/offers" element={<Offers />} />

          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/contact-us" element={<ContactUs />} />
          <Route path="/why-choose-us" element={<WhyChooseUs />} />

          <Route path="/faq" element={<FAQ />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/testimonials" element={<Testimonials />} />
          <Route path="/travel-blog" element={<TravelBlog />} />
          <Route path="/travel-enquiry" element={<TravelEnquiry />} />

          {/* Booking flow */}
          <Route path="/booking/request" element={<BookingRequest />} />
          <Route path="/booking/checkout" element={<BookingCheckout />} />
          <Route path="/booking/payment" element={<Payment />} />
          <Route path="/booking/payment-result" element={<PaymentResult />} />
          <Route path="/booking/confirmation" element={<BookingConfirmation />} />
          <Route path="/booking/success" element={<BookingSuccess />} />
          <Route path="/booking/cancelled" element={<BookingCancelled />} />
          <Route path="/booking/tracking" element={<BookingTracking />} />

          {/* AI Pages */}
          <Route path="/ai-trip-planner" element={<AITripPlanner />} />
          <Route path="/ai-travel-assistant" element={<TravelAssistant />} />
          <Route path="/edit-itinerary" element={<EditItinerary />} />
          <Route path="/saved-itineraries" element={<AISavedItineraries />} />
          <Route path="/trip-planner-results" element={<TripPlannerResults />} />

          {/* Travel Tools */}
          <Route path="/travel-tools" element={<TravelTools />} />
          <Route path="/weather" element={<Weather />} />
          <Route path="/currency-converter" element={<CurrencyConverter />} />
          <Route path="/local-time" element={<LocalTime />} />
          <Route path="/route-planner" element={<RoutePlanner />} />
          <Route path="/distance-calculator" element={<DistanceCalculator />} />
          <Route path="/travel-checklist" element={<TravelChecklist />} />
        </Route>

        {/* AUTHENTICATION PAGES */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        

        {/* USER DASHBOARD LAYOUT */}
        <Route element={<UserLayout />}>
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/user/profile" element={<Profile />} />
          <Route path="/user/edit-profile" element={<EditProfile />} />
          <Route path="/user/change-password" element={<ChangePassword />} />
          <Route path="/user/wishlist" element={<Wishlist />} />
          <Route path="/user/trips" element={<MyTrips />} />
          <Route path="/user/bookings" element={<MyBookings />} />
          <Route path="/user/bookings/:bookingId" element={<BookingDetails />} />
          <Route path="/user/enquiries" element={<MyEnquiries />} />
          <Route path="/user/notifications" element={<Notifications />} />
          <Route path="/user/reviews" element={<MyReviews />} />
          <Route path="/user/saved-itineraries" element={<UserSavedItineraries />} />
          <Route path="/user/travel-preferences" element={<TravelPreferences />} />
          <Route path="/user/settings" element={<AccountSettings />} />
        </Route>

        {/* 404 PAGE */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}
