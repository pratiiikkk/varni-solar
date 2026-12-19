import { View, Text as NativeText } from "@formepdf/react";
import { Text } from "../pdfcn/text";
import { theme as t } from "./theme";
export function Terms({
  terms,
  start = 1,
}: {
  terms: string[];
  start?: number;
}) {
  return (
    <View
      style={{ borderTopWidth: 0.75, borderTopColor: t.line, paddingTop: 13.5 }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 10.5,
        }}
      >
        <Text
          noMargin
          weight="bold"
          style={{ fontFamily: "Body", fontSize: 13.5, color: t.ink }}
        >
          Terms and payment
        </Text>
        <NativeText
          style={{ fontFamily: "Gujarati", fontSize: 9.75, color: t.ink }}
        >
          શરતો અને ચુકવણી
        </NativeText>
      </View>
      {terms.map((term, i) => (
        <View
          key={i}
          wrap={false}
          style={{
            flexDirection: "row",
            gap: 11.25,
            paddingVertical: 6.75,
            borderBottomWidth: 0.75,
            borderBottomColor: "#dce5ee",
          }}
        >
          <NativeText
            style={{
              fontSize: 7.5,
              fontWeight: 700,
              color: t.blue,
              width: 10,
              marginTop: 2.25,
            }}
          >
            {String(start + i).padStart(2, "0")}
          </NativeText>
          <NativeText
            style={{
              fontFamily: "Gujarati",
              fontSize: 9,
              lineHeight: 1.8,
              flex: 1,
              color: t.ink,
            }}
          >
            {term}
          </NativeText>
        </View>
      ))}
    </View>
  );
}
