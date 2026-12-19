import { View, Image, Text, Fixed } from "@formepdf/react";
import type { Brand } from "../../branding/useBranding";
import type { Draft } from "../../quotation/state";
import { theme as t } from "./theme";
export function PageHeader({
  brand,
  draft,
  label = "QUOTATION",
  reference,
  showDetails = true,
}: {
  brand: Brand;
  draft: Pick<Draft, "date" | "panels">;
  label?: string;
  reference?: string;
  showDetails?: boolean;
}) {
  return (
    <View
      style={{
        height: 84,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 31.5,
        paddingVertical: 12,
        gap: 10.5,
      }}
    >
      <View style={{ width: 75, alignItems: "center" }}>
        <Image src={brand.logo} width={60} height={60} alt="Business logo" />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Body",
            fontSize: 12.75,
            fontWeight: 700,
            color: t.ink,
          }}
        >
          {brand.name}
        </Text>
        <Text
          style={{
            fontFamily: "Body",
            fontSize: 8.25,
            color: t.muted,
            lineHeight: 1.6,
            marginTop: 5.25,
          }}
        >
          {[brand.address, brand.phone, brand.email]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
      {showDetails && (
        <DocumentDetails draft={draft} label={label} reference={reference} />
      )}
    </View>
  );
}
export function DocumentDetails({
  draft,
  label = "QUOTATION",
  reference,
}: {
  draft: Pick<Draft, "date" | "panels">;
  label?: string;
  reference?: string;
}) {
  return (
    <View
      style={{
        width: reference ? 144 : 82.5,
        flexShrink: 0,
        gap: reference ? 3 : 0,
      }}
    >
      <Text
        style={{
          fontSize: 8.25,
          textAlign: "right",
          color: "#456383",
          lineHeight: reference ? 1.4 : 1.8,
        }}
      >
        {label}
      </Text>
      {reference && (
        <Text
          style={{
            fontSize: 8,
            textAlign: "right",
            color: t.ink,
            fontWeight: 700,
            lineHeight: 1.4,
          }}
        >
          {reference}
        </Text>
      )}
      <Text
        style={{
          fontSize: 8.25,
          fontWeight: 700,
          textAlign: "right",
          color: t.blue,
          lineHeight: reference ? 1.4 : 1.8,
        }}
      >
        {new Date(draft.date + "T12:00:00").toLocaleDateString("en-IN")}
      </Text>
      {draft.panels.trim() && (
      <Text
        style={{
          fontSize: 8.25,
          textAlign: "right",
          color: "#456383",
          lineHeight: reference ? 1.4 : 1.8,
        }}
      >
        {draft.panels} panels
      </Text>
      )}
    </View>
  );
}
export function PageFooter({
  brand,
  section,
  index,
  authorizedSignatory = false,
  stamp,
}: {
  brand: Brand;
  section: string;
  index: number;
  authorizedSignatory?: boolean;
  stamp?: string;
}) {
  return (
    <Fixed
      position="footer"
      style={{
        height: t.footerHeight + (authorizedSignatory ? (stamp ? 126 : 90) : 0),
      }}
    >
      {authorizedSignatory && (
        <View
          style={{
            height: stamp ? 126 : 90,
            backgroundColor: "#ffffff",
            paddingHorizontal: t.inset,
            paddingTop: stamp ? 8 : 46,
          }}
        >
          {stamp && (
            <View
              style={{
                width: 150,
                marginLeft: t.content - 150,
                alignItems: "flex-end",
                paddingRight: 10,
                marginBottom: 5,
              }}
            >
              <Image
                src={stamp}
                width={76}
                height={76}
                alt="Varni Solar Cleaning blue ink stamp"
              />
            </View>
          )}
          <View
            style={{
              width: 150,
              marginLeft: t.content - 150,
              borderTopWidth: 0.75,
              borderTopColor: t.line,
              paddingTop: 8,
            }}
          >
            <Text
              style={{
                fontFamily: "Body",
                fontSize: 9,
                fontWeight: 700,
                color: t.ink,
                textAlign: "right",
              }}
            >
              Authorized Signatory
            </Text>
          </View>
        </View>
      )}
      <View
        style={{
          backgroundColor: t.ink,
          height: t.footerHeight,
          paddingHorizontal: t.inset,
          paddingTop: 16,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text style={{ fontFamily: "Body", fontSize: 8.25, color: "#ffffff" }}>
          {brand.name}
        </Text>
        <Text style={{ fontSize: 8.25, color: "#ffffff" }}>
          {section} · {String(index + 1).padStart(2, "0")}
        </Text>
      </View>
    </Fixed>
  );
}
