export type CarType = "SEDAN" | "SUV" | "MICROBUS";
export type Transmission = "MANUAL" | "AUTOMATIC";
export type FuelType = "PETROL" | "OCTANE" | "CNG" | "HYBRID" | "DIESEL";

export type Car = {
  id: string;
  ownerId: string;
  name: string;
  brand: string;
  type: CarType;
  modelYear: number;
  registrationNumber: string;
  seats: number;
  transmission: Transmission;
  fuelType: FuelType;
  location: string;
  pricePerDay: number | string;
  imageUrl: string;
  images: string[];
  features: string[];
  mileage: string | null;
  bootSpace: number | null;
  rentalPolicy: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; name: string };
  bookedDates?: string[];
};

export type CarsQuery = {
  search?: string;
  type?: CarType;
  transmission?: Transmission;
  fuelType?: FuelType;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy: "createdAt" | "pricePerDay" | "modelYear" | "name";
  sortOrder: "asc" | "desc";
  page: number;
  limit: number;
};

export type CarListResult = {
  cars: Car[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};
