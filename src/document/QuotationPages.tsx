import type { Draft } from "../quotation/state";
import type { Brand } from "../branding/useBranding";
import { money } from "./format";
import { planDocument } from "./plan";

export function QuotationPages({
  draft,
  brand,
}: {
  draft: Draft;
  brand: Brand;
}) {
  const { customer, date, panels } = draft;
  return (
    <>
      {planDocument(draft).map((page, index) => (
        <article className="pdf-page" data-kind={page.kind} key={index}>
          <div className="pdf-head">
            <img src={brand.logo} alt="Business logo" />
            <div>
              <strong>{brand.name}</strong>
              <small>
                {[brand.address, brand.phone, brand.email]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            </div>
            <span>
              QUOTATION
              <br />
              <b>
                {date
                  ? new Date(date + "T12:00:00").toLocaleDateString("en-IN")
                  : ""}
              </b>
              <br />
              {panels.trim() ? `${panels} panels` : ""}
            </span>
          </div>
          {page.kind === "plans" && (
            <>
              <img
                className="hero"
                src={brand.banner}
                alt="Solar sprinkler cleaning"
              />
              <div className="pdf-body">
                {panels.trim() && <span className="panel-tag">{panels}-PANEL SYSTEM</span>}
                <h1>Automatic solar panel cleaning</h1>
                <p className="gujarati">
                  દરેક પેનલ માટે એક ફુવારો. ડિજિટલ ટાઇમરથી સફાઈનો સમય નક્કી કરો.
                </p>
                {Object.values(customer).some(Boolean) && (
                  <div className="customer">
                    <span>PREPARED FOR</span>
                    <strong>{customer.name}</strong>
                    <small>
                      {[customer.phone, customer.city, customer.address]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </div>
                )}
                <div
                  className="price-grid"
                  style={{
                    gridTemplateColumns:
                      "repeat(" + page.plans.length + ",1fr)",
                  }}
                >
                  {page.plans.map((p) => (
                    <div
                      className={"price-card " + (!p.index ? "featured" : "")}
                      key={p.index}
                    >
                      <i />
                      <h3>{p.name}</h3>
                      <strong>{money(p.price)}</strong>
                  
                      <small>{p.description}</small>
                    </div>
                  ))}
                </div>
               
                {page.terms.length > 0 && (
                  <Terms terms={page.terms} start={1} />
                )}
              </div>
            </>
          )}
          {page.kind === "terms" && (
            <div className="pdf-body">
              <Terms terms={page.terms} start={page.start} />
            </div>
          )}
          {page.kind === "comparison" && (
            <>
              <div className="comparison-title">
                <h1>Plan comparison</h1>
                <p>સાધનો અને ગેરંટીની સરખામણી</p>
              </div>
              <div className="pdf-body">
                <table>
                  <thead>
                    <tr>
                      {["Equipment", ...page.plans.map((p) => p.name)].map(
                        (v, i) => (
                          <th key={i}>{v}</th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {page.rows.map((r, i) => (
                      <tr key={i}>
                        <td>{r[0]}</td>
                        {page.plans.map((p) => (
                          <td key={p.index}>{r[p.index + 1] || "—"}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <footer>
            {brand.name}
            <span>
              {page.kind === "comparison" ? "Specifications" : "Quotation"} ·{" "}
              {index + 1}
            </span>
          </footer>
        </article>
      ))}
    </>
  );
}
function Terms({ terms, start }: { terms: string[]; start: number }) {
  return (
    <div className="terms">
      <h2>
        Terms and payment <span>શરતો અને ચુકવણી</span>
      </h2>
      {terms.map((t, i) => (
        <div className="term" key={i}>
          <b>{String(start + i).padStart(2, "0")}</b>
          <p>{t}</p>
        </div>
      ))}
    </div>
  );
}
