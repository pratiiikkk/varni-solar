import { View, Image, Text as NativeText } from "@formepdf/react";
import { Text } from "../pdfcn/text";
import type { Draft } from "../../quotation/state";
import type { Brand } from "../../branding/useBranding";
import type { DocumentPage } from "../../document/plan";
import { money, serviceText } from "../../document/format";
import { Terms } from "./Terms";
import { theme as t } from "./theme";
export function PlanOptions({
  page,
  draft,
  brand,
}: {
  page: Extract<DocumentPage, { kind: "plans" }>;
  draft: Draft;
  brand: Brand;
}) {
  return (
    <>
      <Image
        src={brand.banner}
        width={t.width}
        height={172.5}
        alt="Solar sprinkler cleaning"
      />
      <View style={{ paddingHorizontal: t.inset }}>
        <View
          style={{
            backgroundColor: t.blue,
            width: 100.5,
            marginTop: -12,
            paddingHorizontal: 14.25,
            paddingVertical: 6.75,
            marginBottom: 14,
          }}
        >
          <NativeText
            style={{ fontSize: 8.25, fontWeight: 700, color: "#ffffff" }}
          >
            {draft.panels}-PANEL SYSTEM
          </NativeText>
        </View>
        <Text
          noMargin
          weight="bold"
          style={{
            fontFamily: "Body",
            fontSize: 24,
            color: t.ink,
            lineHeight: 1.2,
            letterSpacing: -0.525,
            marginBottom: 11.25,
          }}
        >
          Automatic solar panel cleaning
        </Text>
        <NativeText
          style={{
            fontFamily: "Gujarati",
            fontSize: 9.75,
            color: t.muted,
            marginBottom: 16.5,
          }}
        >
          દરેક પેનલ માટે એક ફુવારો. ડિજિટલ ટાઇમરથી સફાઈનો સમય નક્કી કરો.
        </NativeText>
        {Object.values(draft.customer).some(Boolean) && (
          <View
            style={{
              padding: 9.75,
              backgroundColor: "#f6f8fc",
              marginBottom: 15,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10.5 }}
            >
              <NativeText
                style={{
                  fontSize: 6.75,
                  color: "#637b91",
                  letterSpacing: 0.75,
                }}
              >
                PREPARED FOR
              </NativeText>
              <NativeText
                style={{ fontSize: 10.5, fontWeight: 700, color: t.ink }}
              >
                {draft.customer.name}
              </NativeText>
            </View>
            {[
              draft.customer.phone,
              draft.customer.city,
              draft.customer.address,
            ].some(Boolean) && (
              <NativeText
                style={{ fontSize: 8.25, color: t.muted, marginTop: 6 }}
              >
                {[
                  draft.customer.phone,
                  draft.customer.city,
                  draft.customer.address,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </NativeText>
            )}
          </View>
        )}
        <View style={{ flexDirection: "row", gap: 12 }}>
          {page.plans.map((p) => {
            const featured = p.index === 0,
              color = featured ? "#ffffff" : t.ink;
            return (
              <View
                key={p.index}
                wrap={false}
                style={{
                  flex: 1,
                  minHeight: 130.5,
                  paddingVertical: 15,
                  paddingHorizontal: 13.5,
                  backgroundColor: featured ? t.blue : t.pale,
                }}
              >
                <View
                  style={{
                    width: 18.75,
                    height: 3,
                    backgroundColor: featured ? t.amber : t.blue,
                    marginBottom: 9.75,
                  }}
                />
                <Text
                  noMargin
                  weight="bold"
                  style={{
                    fontFamily: "Body",
                    fontSize: 12.75,
                    color,
                    marginBottom: 10.5,
                  }}
                >
                  {p.name}
                </Text>
                <Text
                  noMargin
                  weight="bold"
                  style={{
                    fontFamily: "Body",
                    fontSize: 20.25,
                    letterSpacing: -0.45,
                    color,
                  }}
                >
                  {money(p.price)}
                </Text>
                {/* <NativeText
                  style={{
                    fontSize: 9,
                    color,
                    marginTop: 12,
                    marginBottom: 5.25,
                  }}
                >
                  {serviceText(p.service)}
                </NativeText> */}
                <NativeText
                  style={{
                    fontSize: 8.25,
                    color: featured ? "#ffffff" : t.muted,
                    lineHeight: 1.5,
                  }}
                >
                  {p.description}
                </NativeText>
              </View>
            );
          })}
        </View>
       
        {page.terms.length > 0 && <Terms terms={page.terms} />}
      </View>
    </>
  );
}
