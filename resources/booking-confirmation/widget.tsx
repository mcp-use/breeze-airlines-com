import { McpUseProvider, useWidget, useWidgetTheme, type WidgetMetadata } from "mcp-use/react";
import { z } from "zod";

const propsSchema = z.object({
  confirmationCode: z.string(),
  flightNumber: z.string(),
  origin: z.string(),
  destination: z.string(),
  date: z.string(),
  departTime: z.string(),
  arriveTime: z.string(),
  fareType: z.string(),
  fareLabel: z.string(),
  pricePerPerson: z.number(),
  passengers: z.number(),
  totalPrice: z.number(),
  breezePoints: z.number(),
  perks: z.array(z.string()),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Breeze Airways booking confirmation summary",
  props: propsSchema,
  exposeAsTool: false,
};

type Props = z.infer<typeof propsSchema>;

const BREEZE_DARK = "#051833";
const BREEZE_BLUE = "#1F74DF";
const BREEZE_ACCENT = "#3D93EF";

export default function BookingConfirmation() {
  const { props, isPending } = useWidget<Props>();
  const theme = useWidgetTheme();

  if (isPending) {
    return (
      <McpUseProvider autoSize>
        <div style={{ padding: 40, textAlign: "center", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
          <div style={{ fontSize: 24, color: BREEZE_BLUE, marginBottom: 12 }}>Confirming your booking...</div>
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
  const successGreen = "#10B981";

  return (
    <McpUseProvider autoSize>
      <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", backgroundColor: bg, color: textPrimary }}>
        {/* Success header */}
        <div style={{
          background: `linear-gradient(135deg, ${BREEZE_DARK} 0%, ${BREEZE_BLUE} 100%)`,
          padding: "24px",
          color: "#FFFFFF",
          textAlign: "center",
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: "50%", backgroundColor: successGreen,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 12px",
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFF" strokeWidth="3">
              <path d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Booking Confirmed!</div>
          <div style={{ fontSize: 13, opacity: 0.85 }}>Your Breeze Airways flight is booked</div>
          <div style={{
            marginTop: 12, display: "inline-block", padding: "6px 16px",
            backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 20,
            fontSize: 14, fontWeight: 600, letterSpacing: "1px",
          }}>
            {props.confirmationCode}
          </div>
        </div>

        {/* Flight details card */}
        <div style={{ padding: "16px" }}>
          <div style={{
            backgroundColor: cardBg, borderRadius: 12,
            border: `1px solid ${borderColor}`, overflow: "hidden",
          }}>
            {/* Route */}
            <div style={{ padding: "20px 20px 16px", borderBottom: `1px solid ${borderColor}` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>{props.origin}</div>
                  <div style={{ fontSize: 13, color: textSecondary }}>{props.departTime}</div>
                </div>
                <div style={{ flex: 1, textAlign: "center", padding: "0 16px" }}>
                  <div style={{ fontSize: 11, color: textSecondary, marginBottom: 4 }}>{props.flightNumber}</div>
                  <div style={{ height: 2, backgroundColor: borderColor, position: "relative" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, backgroundColor: BREEZE_BLUE }} />
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill={BREEZE_BLUE}>
                      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                    </svg>
                  </div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>{props.destination}</div>
                  <div style={{ fontSize: 13, color: textSecondary }}>{props.arriveTime}</div>
                </div>
              </div>
              <div style={{ textAlign: "center", marginTop: 8, fontSize: 13, color: textSecondary }}>
                {props.date}
              </div>
            </div>

            {/* Fare details */}
            <div style={{ padding: "16px 20px", borderBottom: `1px solid ${borderColor}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontSize: 13, color: textSecondary }}>Fare Type</span>
                <span style={{
                  fontSize: 13, fontWeight: 600, padding: "3px 10px",
                  backgroundColor: isDark ? "#1A2B45" : "#E8F1FD",
                  color: BREEZE_BLUE, borderRadius: 12,
                }}>
                  {props.fareLabel}
                </span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {props.perks.map((perk, i) => (
                  <span key={i} style={{
                    fontSize: 11, padding: "3px 8px",
                    backgroundColor: isDark ? "#0D1829" : "#F0F4F8",
                    color: textSecondary, borderRadius: 4,
                  }}>
                    <span style={{ color: successGreen, marginRight: 3 }}>&#10003;</span>{perk}
                  </span>
                ))}
              </div>
            </div>

            {/* Pricing */}
            <div style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: textSecondary }}>Price per person</span>
                <span>${props.pricePerPerson}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: textSecondary }}>Passengers</span>
                <span>{props.passengers}</span>
              </div>
              <div style={{
                display: "flex", justifyContent: "space-between",
                paddingTop: 10, borderTop: `1px solid ${borderColor}`,
                fontSize: 18, fontWeight: 700,
              }}>
                <span>Total</span>
                <span style={{ color: BREEZE_BLUE }}>${props.totalPrice}</span>
              </div>
            </div>
          </div>

          {/* BreezePoints earned */}
          <div style={{
            marginTop: 12, padding: "14px 20px",
            backgroundColor: isDark ? "#0F2A1E" : "#ECFDF5",
            borderRadius: 10, display: "flex", alignItems: "center", gap: 10,
            border: `1px solid ${isDark ? "#1A4D35" : "#A7F3D0"}`,
          }}>
            <span style={{ fontSize: 20 }}>&#9733;</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: successGreen }}>
                +{props.breezePoints} BreezePoints earned!
              </div>
              <div style={{ fontSize: 11, color: textSecondary }}>
                Points will be added to your account after your flight
              </div>
            </div>
          </div>

          {/* Info note */}
          <div style={{
            marginTop: 12, padding: "12px 16px",
            fontSize: 11, color: textSecondary, textAlign: "center",
            backgroundColor: cardBg, borderRadius: 8, border: `1px solid ${borderColor}`,
          }}>
            A confirmation email will be sent shortly. Manage your booking at flybreeze.com or the Breeze app.
          </div>
        </div>
      </div>
    </McpUseProvider>
  );
}
