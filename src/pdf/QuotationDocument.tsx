import { Document, Page, View } from "@formepdf/react";
import type { FontRegistration } from "@formepdf/react";
import type { Draft } from "../quotation/state";
import type { Brand } from "../branding/useBranding";
import { planDocument } from "../document/plan";
import { PageHeader, PageFooter } from "./layout/PageChrome";
import { PlanOptions } from "./layout/PlanOptions";
import { Comparison } from "./layout/Comparison";
import { Terms } from "./layout/Terms";
import { theme as t } from "./layout/theme";
export function QuotationDocument({
  draft,
  brand,
  fonts,
}: {
  draft: Draft;
  brand: Brand;
  fonts: FontRegistration[];
}) {
  return (
    <Document
      title="Varni Solar Quotation"
      author={brand.name}
      lang="gu-IN"
      fonts={fonts}
      style={{ fontFamily: "Body", fontSize: 10, color: t.ink }}
    >
      {planDocument(draft).map((page, index) => (
        <Page key={index} size="A4" margin={0}>
          <PageHeader brand={brand} draft={draft} />
          {page.kind === "plans" && (
            <PlanOptions page={page} draft={draft} brand={brand} />
          )}
          {page.kind === "comparison" && <Comparison page={page} />}
          {page.kind === "terms" && (
            <View style={{ paddingHorizontal: t.inset, paddingTop: 18 }}>
              <Terms terms={page.terms} start={page.start} />
            </View>
          )}
          <PageFooter
            brand={brand}
            section={
              page.kind === "comparison" ? "Specifications" : "Quotation"
            }
            index={index}
          />
        </Page>
      ))}
    </Document>
  );
}
