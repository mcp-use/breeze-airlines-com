import { MCPServer, text, widget, object, error } from "mcp-use/server";
import { z } from "zod";

const server = new MCPServer({
  name: "breeze-airways",
  title: "Breeze Airways",
  version: "1.0.0",
  description: "Breeze Airways flight booking assistant",
  baseUrl: process.env.MCP_URL || "http://localhost:3000",
  favicon: "favicon.ico",
  websiteUrl: "https://www.flybreeze.com",
  icons: [
    {
      src: "icon.svg",
      mimeType: "image/svg+xml",
      sizes: ["512x512"],
    },
  ],
});

// --- Mock Data ---

interface FlightData {
  id: string;
  origin: string;
  originCode: string;
  destination: string;
  destinationCode: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  stops: number;
  stopCity?: string;
  aircraft: string;
  flightNumber: string;
  fares: {
    noFlex: number;
    nice: number;
    nicer: number;
    nicest: number | null;
  };
}

const CITY_MAP: Record<string, { name: string; code: string }> = {
  "charleston": { name: "Charleston, SC", code: "CHS" },
  "chs": { name: "Charleston, SC", code: "CHS" },
  "orlando": { name: "Orlando, FL", code: "MCO" },
  "mco": { name: "Orlando, FL", code: "MCO" },
  "tampa": { name: "Tampa, FL", code: "TPA" },
  "tpa": { name: "Tampa, FL", code: "TPA" },
  "new orleans": { name: "New Orleans, LA", code: "MSY" },
  "msy": { name: "New Orleans, LA", code: "MSY" },
  "las vegas": { name: "Las Vegas, NV", code: "LAS" },
  "las": { name: "Las Vegas, NV", code: "LAS" },
  "san francisco": { name: "San Francisco, CA", code: "SFO" },
  "sfo": { name: "San Francisco, CA", code: "SFO" },
  "hartford": { name: "Hartford, CT", code: "BDL" },
  "bdl": { name: "Hartford, CT", code: "BDL" },
  "norfolk": { name: "Norfolk, VA", code: "ORF" },
  "orf": { name: "Norfolk, VA", code: "ORF" },
  "richmond": { name: "Richmond, VA", code: "RIC" },
  "ric": { name: "Richmond, VA", code: "RIC" },
  "jacksonville": { name: "Jacksonville, FL", code: "JAX" },
  "jax": { name: "Jacksonville, FL", code: "JAX" },
  "pittsburgh": { name: "Pittsburgh, PA", code: "PIT" },
  "pit": { name: "Pittsburgh, PA", code: "PIT" },
  "columbus": { name: "Columbus, OH", code: "CMH" },
  "cmh": { name: "Columbus, OH", code: "CMH" },
  "providence": { name: "Providence, RI", code: "PVD" },
  "pvd": { name: "Providence, RI", code: "PVD" },
  "savannah": { name: "Savannah, GA", code: "SAV" },
  "sav": { name: "Savannah, GA", code: "SAV" },
  "west palm beach": { name: "West Palm Beach, FL", code: "PBI" },
  "pbi": { name: "West Palm Beach, FL", code: "PBI" },
  "birmingham": { name: "Birmingham, AL", code: "BHM" },
  "bhm": { name: "Birmingham, AL", code: "BHM" },
  "tallahassee": { name: "Tallahassee, FL", code: "TLH" },
  "tlh": { name: "Tallahassee, FL", code: "TLH" },
};

function resolveCity(input: string): { name: string; code: string } | null {
  const lower = input.toLowerCase().trim();
  if (CITY_MAP[lower]) return CITY_MAP[lower];
  for (const key of Object.keys(CITY_MAP)) {
    if (key.includes(lower) || lower.includes(key)) return CITY_MAP[key];
  }
  return null;
}

function generateFlights(originCode: string, destCode: string, date: string): FlightData[] {
  const seed = (originCode + destCode + date).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const rand = (min: number, max: number, offset = 0) => {
    const v = ((seed + offset) * 9301 + 49297) % 233280;
    return Math.floor(min + (v / 233280) * (max - min));
  };

  const hasA220 = rand(0, 10, 0) > 3;
  const basePrice = rand(49, 149, 1);

  const flights: FlightData[] = [];

  // Flight 1: Early morning nonstop
  flights.push({
    id: `MX${rand(100, 999, 10)}`,
    origin: "", originCode, destination: "", destinationCode: destCode,
    departTime: `${rand(6, 8, 2)}:${rand(0, 5, 3)}0 AM`,
    arriveTime: `${rand(9, 12, 4)}:${rand(0, 5, 5)}5 AM`,
    duration: `${rand(2, 4, 6)}h ${rand(10, 55, 7)}m`,
    stops: 0, aircraft: hasA220 ? "Airbus A220-300" : "Embraer E195",
    flightNumber: `MX${rand(100, 999, 10)}`,
    fares: {
      noFlex: basePrice,
      nice: basePrice + rand(25, 50, 8),
      nicer: basePrice + rand(70, 110, 9),
      nicest: hasA220 ? basePrice + rand(140, 200, 10) : null,
    },
  });

  // Flight 2: Midday with possible stop
  const hasStop = rand(0, 10, 20) > 5;
  const stopCities = ["TPA", "MCO", "CHS", "JAX", "RIC"];
  flights.push({
    id: `MX${rand(100, 999, 30)}`,
    origin: "", originCode, destination: "", destinationCode: destCode,
    departTime: `${rand(11, 1, 22) === 0 ? 12 : rand(11, 1, 22)}:${rand(0, 5, 23)}0 ${rand(0, 2, 50) > 0 ? "PM" : "AM"}`,
    arriveTime: `${rand(2, 6, 24)}:${rand(0, 5, 25)}5 PM`,
    duration: `${rand(2, 5, 26)}h ${rand(10, 55, 27)}m`,
    stops: hasStop ? 1 : 0,
    stopCity: hasStop ? stopCities[rand(0, stopCities.length, 28)] : undefined,
    aircraft: "Embraer E195",
    flightNumber: `MX${rand(100, 999, 30)}`,
    fares: {
      noFlex: basePrice - rand(5, 20, 31),
      nice: basePrice + rand(15, 40, 32),
      nicer: basePrice + rand(55, 95, 33),
      nicest: null,
    },
  });

  // Flight 3: Evening nonstop
  flights.push({
    id: `MX${rand(100, 999, 40)}`,
    origin: "", originCode, destination: "", destinationCode: destCode,
    departTime: `${rand(4, 7, 42)}:${rand(0, 5, 43)}0 PM`,
    arriveTime: `${rand(8, 11, 44)}:${rand(0, 5, 45)}5 PM`,
    duration: `${rand(2, 4, 46)}h ${rand(10, 55, 47)}m`,
    stops: 0, aircraft: hasA220 ? "Airbus A220-300" : "Embraer E195",
    flightNumber: `MX${rand(100, 999, 40)}`,
    fares: {
      noFlex: basePrice + rand(10, 30, 48),
      nice: basePrice + rand(35, 60, 49),
      nicer: basePrice + rand(80, 120, 50),
      nicest: hasA220 ? basePrice + rand(150, 220, 51) : null,
    },
  });

  return flights;
}

const FARE_PERKS: Record<string, string[]> = {
  noFlex: ["1 personal item", "No changes allowed"],
  nice: ["1 personal item", "1 carry-on", "No change fees", "2X BreezePoints"],
  nicer: ["1 personal item", "1 carry-on", "1 checked bag", "Priority boarding", "Free WiFi", "4X BreezePoints"],
  nicest: ["1 personal item", "1 carry-on", "2 checked bags", "Extra legroom (39\")", "Free WiFi", "Free drinks & snacks", "6X BreezePoints"],
};

const POINTS_MULTIPLIER: Record<string, number> = {
  noFlex: 0.01,
  nice: 0.02,
  nicer: 0.04,
  nicest: 0.06,
};

// --- Tools ---

server.tool(
  {
    name: "search-flights",
    description: "Search for available Breeze Airways flights between two cities. Returns flight options with fare bundles (No Flex, Nice, Nicer, Nicest).",
    schema: z.object({
      origin: z.string().describe("Departure city name or airport code (e.g., 'Charleston' or 'CHS')"),
      destination: z.string().describe("Arrival city name or airport code (e.g., 'Orlando' or 'MCO')"),
      date: z.string().describe("Travel date in YYYY-MM-DD format"),
      returnDate: z.string().optional().describe("Return date in YYYY-MM-DD format for round trips"),
      passengers: z.number().min(1).max(6).default(1).describe("Number of passengers (1-6)"),
    }),
    widget: {
      name: "flight-results",
      invoking: "Searching Breeze Airways flights...",
      invoked: "Flights found!",
    },
  },
  async ({ origin, destination, date, returnDate, passengers }) => {
    const originCity = resolveCity(origin);
    const destCity = resolveCity(destination);

    if (!originCity) {
      return error(`Could not find Breeze Airways service for "${origin}". Try a city name like Charleston, Orlando, Tampa, Las Vegas, etc.`);
    }
    if (!destCity) {
      return error(`Could not find Breeze Airways service for "${destination}". Try a city name like Charleston, Orlando, Tampa, Las Vegas, etc.`);
    }

    const flights = generateFlights(originCity.code, destCity.code, date);
    flights.forEach(f => {
      f.origin = originCity.name;
      f.destination = destCity.name;
    });

    return widget({
      props: {
        origin: originCity.name,
        originCode: originCity.code,
        destination: destCity.name,
        destinationCode: destCity.code,
        departDate: date,
        returnDate,
        passengers,
        flights,
      },
      output: text(
        `Found ${flights.length} Breeze Airways flights from ${originCity.name} (${originCity.code}) to ${destCity.name} (${destCity.code}) on ${date}.\n\n` +
        flights.map(f =>
          `${f.flightNumber}: Departs ${f.departTime}, arrives ${f.arriveTime} (${f.duration}, ${f.stops === 0 ? "nonstop" : f.stops + " stop"}) - From $${f.fares.noFlex}`
        ).join("\n")
      ),
    });
  }
);

server.tool(
  {
    name: "book-flight",
    description: "Book a selected Breeze Airways flight with the chosen fare type. Returns a booking confirmation.",
    schema: z.object({
      flightId: z.string().describe("Flight ID from search results"),
      fareType: z.string().describe("Fare bundle: noFlex, nice, nicer, or nicest"),
      flightNumber: z.string().describe("Flight number"),
      departTime: z.string().describe("Departure time"),
      arriveTime: z.string().describe("Arrival time"),
      origin: z.string().describe("Origin airport code"),
      destination: z.string().describe("Destination airport code"),
      date: z.string().describe("Travel date"),
      price: z.number().describe("Price per person"),
      fareLabel: z.string().describe("Fare label (Nice, Nicer, etc.)"),
      passengers: z.number().describe("Number of passengers"),
    }),
    widget: {
      name: "booking-confirmation",
      invoking: "Confirming your Breeze booking...",
      invoked: "Booking confirmed!",
    },
  },
  async ({ flightId, fareType, flightNumber, departTime, arriveTime, origin, destination, date, price, fareLabel, passengers }) => {
    const totalPrice = price * passengers;
    const pointsRate = POINTS_MULTIPLIER[fareType] || 0.01;
    const breezePoints = Math.round(totalPrice * pointsRate * 100);
    const perks = FARE_PERKS[fareType] || FARE_PERKS.noFlex;

    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let confirmationCode = "";
    for (let i = 0; i < 6; i++) {
      confirmationCode += chars[Math.floor(Math.random() * chars.length)];
    }

    return widget({
      props: {
        confirmationCode,
        flightNumber,
        origin,
        destination,
        date,
        departTime,
        arriveTime,
        fareType,
        fareLabel,
        pricePerPerson: price,
        passengers,
        totalPrice,
        breezePoints,
        perks,
      },
      output: text(
        `Booking Confirmed!\n\n` +
        `Confirmation Code: ${confirmationCode}\n` +
        `Flight: ${flightNumber} | ${origin} -> ${destination}\n` +
        `Date: ${date} | Departs: ${departTime} | Arrives: ${arriveTime}\n` +
        `Fare: ${fareLabel} | $${price}/person x ${passengers} = $${totalPrice} total\n` +
        `BreezePoints earned: ${breezePoints}\n\n` +
        `Includes: ${perks.join(", ")}`
      ),
    });
  }
);

server.tool(
  {
    name: "get-fare-info",
    description: "Get detailed information about Breeze Airways fare bundles (No Flex, Nice, Nicer, Nicest) including what's included in each.",
    schema: z.object({
      fareType: z.string().optional().describe("Specific fare to get info about: noFlex, nice, nicer, nicest. Leave empty for all fares."),
    }),
  },
  async ({ fareType }) => {
    const fares: Record<string, { label: string; description: string; perks: string[]; points: string }> = {
      noFlex: {
        label: "No Flex",
        description: "Our most affordable option. Great if your plans are set.",
        perks: FARE_PERKS.noFlex,
        points: "1% BreezePoints",
      },
      nice: {
        label: "Nice",
        description: "Flexibility with no change fees and a carry-on included.",
        perks: FARE_PERKS.nice,
        points: "2% BreezePoints",
      },
      nicer: {
        label: "Nicer",
        description: "More room, more bags, and premium perks like WiFi and priority boarding.",
        perks: FARE_PERKS.nicer,
        points: "4% BreezePoints",
      },
      nicest: {
        label: "Nicest",
        description: "Our premium experience with extra legroom, free drinks & snacks, and top-tier perks. Available on A220-300 aircraft.",
        perks: FARE_PERKS.nicest,
        points: "6% BreezePoints",
      },
    };

    if (fareType && fares[fareType]) {
      const fare = fares[fareType];
      return text(
        `**${fare.label}** - ${fare.description}\n\n` +
        `Included:\n${fare.perks.map(p => `  - ${p}`).join("\n")}\n\n` +
        `Earn: ${fare.points}`
      );
    }

    return text(
      Object.values(fares).map(f =>
        `**${f.label}**\n${f.description}\nIncludes: ${f.perks.join(" | ")}\nEarn: ${f.points}`
      ).join("\n\n---\n\n")
    );
  }
);

server.tool(
  {
    name: "get-destinations",
    description: "List available Breeze Airways destinations and cities served.",
    schema: z.object({}),
  },
  async () => {
    const cities = Object.values(CITY_MAP)
      .filter((v, i, arr) => arr.findIndex(x => x.code === v.code) === i)
      .sort((a, b) => a.name.localeCompare(b.name));

    return text(
      `Breeze Airways serves ${cities.length} cities:\n\n` +
      cities.map(c => `${c.code} - ${c.name}`).join("\n")
    );
  }
);

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
console.log(`Server running on port ${PORT}`);
server.listen(PORT);
