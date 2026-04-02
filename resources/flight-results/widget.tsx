import { useState } from "react";
import { McpUseProvider, useWidget, useWidgetTheme, useCallTool, type WidgetMetadata } from "mcp-use/react";
import { z } from "zod";

const propsSchema = z.object({
  origin: z.string(),
  originCode: z.string(),
  destination: z.string(),
  destinationCode: z.string(),
  departDate: z.string(),
  returnDate: z.string().optional(),
  passengers: z.number(),
  flights: z.array(z.object({
    id: z.string(),
    departTime: z.string(),
    arriveTime: z.string(),
    duration: z.string(),
    stops: z.number(),
    stopCity: z.string().optional(),
    aircraft: z.string(),
    flightNumber: z.string(),
    fares: z.object({
      noFlex: z.number(),
      nice: z.number(),
      nicer: z.number(),
      nicest: z.number().nullable(),
    }),
  })),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Breeze Airways flight search results with fare selection",
  props: propsSchema,
  exposeAsTool: false,
};

type Props = z.infer<typeof propsSchema>;

const BREEZE_DARK = "#051833";
const BREEZE_BLUE = "#1F74DF";
const BREEZE_LIGHT_BLUE = "#E8F1FD";
const BREEZE_ACCENT = "#3D93EF";

interface FareInfo {
  key: string;
  label: string;
  color: string;
  perks: string[];
}

const FARE_TIERS: FareInfo[] = [
  {
    key: "noFlex",
    label: "No Flex",
    color: "#6B7280",
    perks: ["1 personal item", "No changes allowed"],
  },
  {
    key: "nice",
    label: "Nice",
    color: BREEZE_ACCENT,
    perks: ["1 personal item", "1 carry-on", "No change fees", "2X BreezePoints"],
  },
  {
    key: "nicer",
    label: "Nicer",
    color: BREEZE_BLUE,
    perks: ["1 personal item", "1 carry-on", "1 checked bag", "Priority boarding", "Free WiFi", "4X BreezePoints"],
  },
  {
    key: "nicest",
    label: "Nicest",
    color: BREEZE_DARK,
    perks: ["1 personal item", "1 carry-on", "2 checked bags", "Extra legroom (39\")", "Free WiFi", "Free drinks & snacks", "6X BreezePoints"],
  },
];

export default function FlightResults() {
  const { props, isPending } = useWidget<Props>();
  const theme = useWidgetTheme();
  const { callTool: bookFlight, isPending: isBooking } = useCallTool("book-flight");
  const [selectedFlight, setSelectedFlight] = useState<string | null>(null);
  const [selectedFare, setSelectedFare] = useState<string | null>(null);
  const [expandedFlight, setExpandedFlight] = useState<string | null>(null);

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <div style={{ padding: 40, textAlign: "center", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
          <div style={{ fontSize: 32, marginBottom: 16, color: BREEZE_BLUE }}>BreezeEZ</div>
          <p style={{ color: "#6B7280" }}>Searching for the best fares...</p>
        </div>
      </McpUseProvider>
    );
  }

  const isDark = theme === "dark";
  const bg = isDark ? "#0A1628" : "#F7F9FC";
  const cardBg = isDark ? "#111D32" : "#FFFFFF";
  const textPrimary = isDark ? "#E8F1FD" : BREEZE_DARK;
  const textSecondary = isDark ? "#8DA4C2" : "#5A6B82";
  const borderColor = isDark ? "#1C2D47" : "#E2E8F0";

  const handleSelectFare = (flightId: string, fareKey: string) => {
    setSelectedFlight(flightId);
    setSelectedFare(fareKey);
  };

  const handleBook = () => {
    if (!selectedFlight || !selectedFare) return;
    const flight = props.flights.find(f => f.id === selectedFlight);
    if (!flight) return;
    const farePrice = flight.fares[selectedFare as keyof typeof flight.fares];
    const fareTier = FARE_TIERS.find(f => f.key === selectedFare);
    bookFlight({
      flightId: selectedFlight,
      fareType: selectedFare,
      flightNumber: flight.flightNumber,
      departTime: flight.departTime,
      arriveTime: flight.arriveTime,
      origin: props.originCode,
      destination: props.destinationCode,
      date: props.departDate,
      price: farePrice as number,
      fareLabel: fareTier?.label || selectedFare,
      passengers: props.passengers,
    });
  };

  return (
    <McpUseProvider autoSize>
      <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", backgroundColor: bg, color: textPrimary }}>
        {/* Header */}
        <div style={{
          background: `linear-gradient(135deg, ${BREEZE_DARK} 0%, ${BREEZE_BLUE} 100%)`,
          padding: "20px 24px",
          color: "#FFFFFF",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.5px" }}>Br</span>
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.5px", textDecoration: "underline", textDecorationColor: BREEZE_ACCENT, textUnderlineOffset: "4px" }}>EZ</span>
            <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.5px" }}>e</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 20, fontWeight: 600 }}>{props.originCode}</span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
              <span style={{ fontSize: 20, fontWeight: 600 }}>{props.destinationCode}</span>
            </div>
            <span style={{ fontSize: 13, opacity: 0.85 }}>
              {props.departDate}{props.returnDate ? ` - ${props.returnDate}` : ""} | {props.passengers} passenger{props.passengers > 1 ? "s" : ""}
            </span>
          </div>
          <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>
            {props.origin} to {props.destination}
          </div>
        </div>

        {/* Results count */}
        <div style={{ padding: "12px 24px", fontSize: 13, color: textSecondary, borderBottom: `1px solid ${borderColor}` }}>
          {props.flights.length} flight{props.flights.length !== 1 ? "s" : ""} found
        </div>

        {/* Flight cards */}
        <div style={{ padding: "12px 16px" }}>
          {props.flights.map((flight) => {
            const isExpanded = expandedFlight === flight.id;
            const isSelected = selectedFlight === flight.id;

            return (
              <div
                key={flight.id}
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 12,
                  marginBottom: 12,
                  border: isSelected ? `2px solid ${BREEZE_BLUE}` : `1px solid ${borderColor}`,
                  overflow: "hidden",
                  transition: "border-color 0.2s",
                }}
              >
                {/* Flight summary row */}
                <div
                  onClick={() => setExpandedFlight(isExpanded ? null : flight.id)}
                  style={{ padding: "16px 20px", cursor: "pointer" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                      {/* Times */}
                      <div style={{ minWidth: 180 }}>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                          <span style={{ fontSize: 22, fontWeight: 700 }}>{flight.departTime}</span>
                          <span style={{ color: textSecondary, fontSize: 13 }}>-</span>
                          <span style={{ fontSize: 22, fontWeight: 700 }}>{flight.arriveTime}</span>
                        </div>
                        <div style={{ fontSize: 12, color: textSecondary, marginTop: 2 }}>
                          {flight.flightNumber} | {flight.aircraft}
                        </div>
                      </div>

                      {/* Duration & stops */}
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 13, color: textSecondary }}>{flight.duration}</div>
                        <div style={{ width: 80, height: 2, backgroundColor: borderColor, margin: "4px auto", position: "relative" }}>
                          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, backgroundColor: BREEZE_BLUE }} />
                          {flight.stops > 0 && (
                            <div style={{
                              position: "absolute", top: -3, left: "50%", transform: "translateX(-50%)",
                              width: 8, height: 8, borderRadius: "50%", backgroundColor: BREEZE_ACCENT, border: `2px solid ${cardBg}`,
                            }} />
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: flight.stops === 0 ? "#10B981" : BREEZE_ACCENT }}>
                          {flight.stops === 0 ? "Nonstop" : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}${flight.stopCity ? ` (${flight.stopCity})` : ""}`}
                        </div>
                      </div>
                    </div>

                    {/* Price */}
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 12, color: textSecondary }}>from</div>
                      <div style={{ fontSize: 24, fontWeight: 700, color: BREEZE_BLUE }}>
                        ${flight.fares.noFlex}
                      </div>
                      <div style={{ fontSize: 11, color: textSecondary }}>per person</div>
                    </div>
                  </div>

                  <div style={{ textAlign: "center", marginTop: 8 }}>
                    <span style={{ fontSize: 11, color: BREEZE_BLUE }}>
                      {isExpanded ? "Hide fare options" : "View fare options"}
                      <span style={{ marginLeft: 4 }}>{isExpanded ? "\u25B2" : "\u25BC"}</span>
                    </span>
                  </div>
                </div>

                {/* Fare selection (expanded) */}
                {isExpanded && (
                  <div style={{
                    borderTop: `1px solid ${borderColor}`,
                    padding: "16px 12px",
                    backgroundColor: isDark ? "#0D1829" : "#F8FAFD",
                  }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                      {FARE_TIERS.map((fare) => {
                        const price = flight.fares[fare.key as keyof typeof flight.fares];
                        const isUnavailable = price === null;
                        const isFareSelected = selectedFlight === flight.id && selectedFare === fare.key;

                        return (
                          <div
                            key={fare.key}
                            onClick={() => !isUnavailable && handleSelectFare(flight.id, fare.key)}
                            style={{
                              borderRadius: 10,
                              border: isFareSelected ? `2px solid ${fare.color}` : `1px solid ${borderColor}`,
                              padding: "14px 10px",
                              cursor: isUnavailable ? "not-allowed" : "pointer",
                              opacity: isUnavailable ? 0.4 : 1,
                              backgroundColor: isFareSelected ? (isDark ? "#1A2B45" : BREEZE_LIGHT_BLUE) : cardBg,
                              transition: "all 0.2s",
                              textAlign: "center",
                            }}
                          >
                            <div style={{
                              fontSize: 11, fontWeight: 700, textTransform: "uppercase",
                              letterSpacing: "0.5px", color: fare.color, marginBottom: 6,
                            }}>
                              {fare.label}
                            </div>
                            <div style={{ fontSize: 22, fontWeight: 700, color: textPrimary, marginBottom: 8 }}>
                              {isUnavailable ? "--" : `$${price}`}
                            </div>
                            <div style={{ borderTop: `1px solid ${borderColor}`, paddingTop: 8 }}>
                              {fare.perks.map((perk, i) => (
                                <div key={i} style={{ fontSize: 10, color: textSecondary, marginBottom: 3, display: "flex", alignItems: "center", gap: 4 }}>
                                  <span style={{ color: "#10B981", fontSize: 10 }}>&#10003;</span>
                                  {perk}
                                </div>
                              ))}
                            </div>
                            {isFareSelected && (
                              <div style={{
                                marginTop: 8, fontSize: 10, fontWeight: 600,
                                color: fare.color, textTransform: "uppercase",
                              }}>
                                Selected
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Book button */}
        {selectedFlight && selectedFare && (
          <div style={{
            padding: "16px 24px",
            borderTop: `1px solid ${borderColor}`,
            backgroundColor: cardBg,
            position: "sticky",
            bottom: 0,
          }}>
            <button
              onClick={handleBook}
              disabled={isBooking}
              style={{
                width: "100%",
                padding: "14px 24px",
                backgroundColor: isBooking ? "#9CA3AF" : BREEZE_BLUE,
                color: "#FFFFFF",
                border: "none",
                borderRadius: 8,
                fontSize: 16,
                fontWeight: 600,
                cursor: isBooking ? "not-allowed" : "pointer",
                transition: "background-color 0.2s",
              }}
            >
              {isBooking ? "Processing..." : `Continue to Book - $${(() => {
                const f = props.flights.find(fl => fl.id === selectedFlight);
                if (!f) return 0;
                const p = f.fares[selectedFare as keyof typeof f.fares] as number;
                return p * props.passengers;
              })()} total`}
            </button>
            <div style={{ textAlign: "center", fontSize: 11, color: textSecondary, marginTop: 6 }}>
              {props.passengers} passenger{props.passengers > 1 ? "s" : ""} x ${(() => {
                const f = props.flights.find(fl => fl.id === selectedFlight);
                return f ? f.fares[selectedFare as keyof typeof f.fares] : 0;
              })()} ({FARE_TIERS.find(f => f.key === selectedFare)?.label})
            </div>
          </div>
        )}
      </div>
    </McpUseProvider>
  );
}
