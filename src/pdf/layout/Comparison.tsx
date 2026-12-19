import { View, Text as NativeText, Table, Row, Cell } from "@formepdf/react";
import { Text } from "../pdfcn/text";
import type { DocumentPage } from "../../document/plan";
import { theme as t } from "./theme";
export function Comparison({
  page,
}: {
  page: Extract<DocumentPage, { kind: "comparison" }>;
}) {
  return (
    <>
      <View
        style={{
          backgroundColor: t.ink,
          paddingVertical: 18,
          paddingHorizontal: t.inset,
          marginBottom: 16.5,
        }}
      >
        <View
          style={{
            borderLeftWidth: 3,
            borderLeftColor: t.amber,
            paddingLeft: 13.5,
          }}
        >
          <Text
            noMargin
            weight="bold"
            style={{ fontFamily: "Body", color: "#ffffff", fontSize: 22.5 }}
          >
            Plan comparison
          </Text>
        </View>
        <NativeText
          style={{
            fontFamily: "Gujarati",
            fontSize: 9.75,
            color: "#ffffff",
            marginTop: 6.75,
            marginLeft: 16.5,
          }}
        >
          સાધનો, ગેરંટી અને મફત સર્વિસની સરખામણી
        </NativeText>
      </View>
      <View style={{ paddingHorizontal: t.inset }}>
        <Table
          style={{ width: t.content }}
          columns={[
            { width: { fixed: t.content * 0.29 } },
            ...page.plans.map(() => ({
              width: { fixed: (t.content * 0.71) / page.plans.length },
            })),
          ]}
        >
          <Row header>
            {["Equipment", ...page.plans.map((p) => p.name)].map((v, j) => (
              <Cell
                key={j}
                style={{
                  paddingVertical: 12,
                  paddingHorizontal: 6.75,
                  borderBottomWidth: 0.75,
                  borderBottomColor: t.blue,
                  backgroundColor: j === 1 ? t.pale : "#ffffff",
                }}
              >
                <NativeText
                  style={{
                    fontFamily: "Body",
                    fontSize: 11.25,
                    fontWeight: 700,
                    textAlign: j ? "center" : "left",
                    color: t.blue,
                  }}
                >
                  {v}
                </NativeText>
              </Cell>
            ))}
          </Row>
          {page.rows.map((r, i) => (
            <Row key={i}>
              {[r[0], ...page.plans.map((p) => r[p.index + 1] || "—")].map(
                (v, j) => (
                  <Cell
                    key={j}
                    style={{
                      height: 40.5,
                      minHeight: 40.5,
                      paddingVertical: 7.5,
                      paddingHorizontal: 7.5,
                      borderBottomWidth: 0.75,
                      borderBottomColor: t.line,
                      backgroundColor: j === 1 ? t.pale : "#ffffff",
                    }}
                  >
                    <NativeText
                      style={{
                        fontFamily: "Body",
                        fontSize: 10,
                        lineHeight: 1.35,
                        textAlign: j ? "center" : "left",
                        fontWeight: j ? 400 : 600,
                        color: j ? t.ink : "#47627c",
                      }}
                    >
                      {v}
                    </NativeText>
                  </Cell>
                ),
              )}
            </Row>
          ))}
        </Table>
      </View>
    </>
  );
}
