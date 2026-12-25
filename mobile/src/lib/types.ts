// What the API answers, field by field (api/src/main/java/com/freesolo/api/dto).

export interface Person {
  id: string;
  name: string | null;
  image: string | null;
}

export interface Listing {
  id: string;
  kind: "experience" | "trip";
  host: Person | null;
  business: { id: string; name: string; address: string; city: string } | null;
  title: string;
  description: string;
  category: string;
  emoji: string | null;
  city: string;
  lat: number | null;
  lng: number | null;
  date: string;
  time: string;
  endDate: string | null;
  durationMins: number;
  minSeats: number;
  maxSeats: number;
  price: number;
  coverImage: string | null;
  itinerary: string | null;
  included: string | null;
  joinPolicy: "instant" | "approval";
  route: string | null;
  status: string;
  filledSeats: number;
  availableSeats: number;
}

export type BookingStatus = "requested" | "pending" | "confirmed" | "completed" | "cancelled" | "declined";

export interface Booking {
  id: string;
  experience: Pick<Listing, "id" | "kind" | "title" | "date" | "endDate" | "time" | "city" | "coverImage">;
  seats: number;
  status: BookingStatus;
  hasReview: boolean;
}

export interface Member extends Person {
  countriesVisited: number;
  status: string;
}

export interface Review {
  id: string;
  author: Person | null;
  rating: number;
  body: string;
  createdAt: string;
}

export interface HostedListing {
  listing: Listing;
  pendingRequests: number;
}

export interface JoinRequest {
  id: string;
  status: BookingStatus;
  seats: number;
  message: string | null;
  createdAt: string;
  traveler: Person & { bio: string | null; countriesVisited: number; memberSince: string };
}

export interface Message {
  id: string;
  body: string;
  createdAt: string;
  author: Person & { host: boolean };
}

export interface Alert {
  id: string;
  type: string;
  title: string;
  body: string;
  data: string | null;
  read: boolean;
  createdAt: string;
}

export interface Venue {
  id: string;
  name: string;
  type: string;
  address: string;
  city: string;
  status: string;
}

export interface VenueDashboard {
  business: Venue;
  stats: { revenue: number; liveExperiences: number; travelers: number };
  upcoming: {
    id: string;
    emoji: string | null;
    title: string;
    date: string;
    time: string;
    status: string;
    filled: number;
    total: number;
  }[];
}

export interface User extends Person {
  email: string;
  bio: string | null;
  role: string;
  status: string;
  countriesVisited: number;
  marketingOptIn: boolean;
  createdAt: string;
}
