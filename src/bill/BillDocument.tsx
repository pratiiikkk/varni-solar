import { Document, Page, View, Text, Table, Row, Cell } from "@formepdf/react";
import type { FontRegistration } from "@formepdf/react";
import type { Brand } from "../branding/useBranding";
import {
  PageHeader,
  PageFooter,
  DocumentDetails,
} from "../pdf/layout/PageChrome";
import { theme as t } from "../pdf/layout/theme";
import { split } from "../document/plan";
import type { BillDraft } from "./state";
import { calculateBill, billMoney } from "./state";
export function BillDocument({
  bill,
  brand,
  fonts,
  stamp,
}: {
  bill: BillDraft;
  brand: Brand;
  fonts: FontRegistration[];
  stamp?: string;
}) {
  const totals = calculateBill(bill),
    pages = split(bill.items, 7);
  return (
    <Document
      title={"Bill " + bill.number}
      author={brand.name}
      lang="gu-IN"
      fonts={fonts}
      style={{ fontFamily: "Body", fontSize: 10, color: t.ink }}
    >
      {pages.map((items, page) => (
        <Page key={page} size="A4" margin={0}>
          <PageHeader
            brand={brand}
            draft={bill}
            label="BILL"
            reference={bill.number}
            showDetails={false}
          />
          <View
            style={{
              backgroundColor: t.ink,
              paddingHorizontal: t.inset,
              paddingVertical: 16,
              marginBottom: 18,
            }}
          >
            <Text style={{ fontSize: 23, fontWeight: 700, color: "#ffffff" }}>
              Service bill
            </Text>
          </View>
          <View style={{ paddingHorizontal: t.inset }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 18,
                backgroundColor: "#f6f8fc",
                padding: 12,
                marginBottom: 18,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 8, color: t.muted, marginBottom: 6 }}>
                  BILL TO
                </Text>
                <Text style={{ fontSize: 12, fontWeight: 700 }}>
                  {bill.customer.name || "Customer"}
                </Text>
                <Text style={{ fontSize: 9, color: t.muted, marginTop: 5 }}>
                  {[
                    bill.customer.phone,
                    bill.customer.city,
                    bill.customer.address,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              </View>
              <DocumentDetails
                draft={bill}
                label="BILL"
                reference={bill.number}
              />
            </View>
            <Table
              style={{ width: t.content }}
              columns={[
                { width: { fixed: 26 } },
                { width: { fixed: t.content - 230 } },
                { width: { fixed: 44 } },
                { width: { fixed: 75 } },
                { width: { fixed: 85 } },
              ]}
            >
              <Row header>
                {["#", "Description", "Qty", "Rate", "Amount"].map(
                  (value, i) => (
                    <Cell
                      key={i}
                      style={{
                        padding: 8,
                        backgroundColor: t.pale,
                        borderBottomWidth: 0.75,
                        borderBottomColor: t.blue,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 9,
                          fontWeight: 700,
                          color: t.blue,
                          textAlign: i > 1 ? "right" : "left",
                        }}
                      >
                        {value}
                      </Text>
                    </Cell>
                  ),
                )}
              </Row>
              {items.map((item, i) => (
                <Row key={i}>
                  {[
                    String(page * 7 + i + 1),
                    item.description,
                    item.quantity,
                    billMoney(Math.round(Number(item.rate) * 100)),
                    billMoney(totals.lines[page * 7 + i]),
                  ].map((value, j) => (
                    <Cell
                      key={j}
                      style={{
                        padding: 8,
                        minHeight: 34,
                        borderBottomWidth: 0.75,
                        borderBottomColor: t.line,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 9,
                          fontFamily: j === 1 ? "Gujarati" : "Body",
                          lineHeight: 1.5,
                          textAlign: j > 1 ? "right" : "left",
                        }}
                      >
                        {value}
                      </Text>
                    </Cell>
                  ))}
                </Row>
              ))}
            </Table>
            {page === pages.length - 1 ? (
              <>
                <View
                  style={{
                    width: 250,
                    marginLeft: t.content - 250,
                    marginTop: 18,
                  }}
                >
                  {[
                    ["Subtotal", totals.subtotal],
                    ["Discount", totals.discount],
                    ["Total amount", totals.total],
                    ...(totals.credit
                      ? [["Credit / excess paid", totals.credit]]
                      : []),
                  ].map(([label, value]) => (
                    <View
                      key={label}
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        padding: 9,
                        backgroundColor:
                          label === "Total amount" ? t.pale : "#ffffff",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: label === "Total amount" ? 700 : 400,
                          color: t.ink,
                        }}
                      >
                        {label}
                      </Text>
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: t.ink,
                        }}
                      >
                        {billMoney(Number(value))}
                      </Text>
                    </View>
                  ))}
                </View>
                <View
                  style={{
                    borderTopWidth: 0.75,
                    borderTopColor: t.line,
                    marginTop: 18,
                    paddingTop: 12,
                  }}
                >
                  <Text style={{ fontSize: 9, fontWeight: 700 }}>
                    Payment details
                  </Text>
                  <Text style={{ fontSize: 9, color: t.muted, marginTop: 6 }}>
                    {[bill.paymentMethod, bill.paymentReference]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                  {bill.notes && (
                    <Text
                      style={{
                        fontFamily: "Gujarati",
                        fontSize: 9,
                        color: t.muted,
                        lineHeight: 1.6,
                        marginTop: 10,
                      }}
                    >
                      {bill.notes}
                    </Text>
                  )}
                </View>
              </>
            ) : (
              <Text
                style={{
                  fontSize: 9,
                  color: t.muted,
                  textAlign: "right",
                  marginTop: 16,
                }}
              >
                Continued on the next page
              </Text>
            )}
          </View>
          <PageFooter
            brand={brand}
            authorizedSignatory={page === pages.length - 1}
            stamp={stamp}
            section={"Bill " + bill.number}
            index={page}
          />
        </Page>
      ))}
    </Document>
  );
}
