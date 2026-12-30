/**
 * IPO Glossary — single source of truth for the grouped 100+ term list.
 * Used by:
 *  - scripts/seed.mjs            (fresh DB seed, truncates first)
 *  - scripts/gen-glossary-sql.mjs (migration SQL for EXISTING DBs, e.g. Hostinger phpMyAdmin)
 *
 * Format: [term, slug, definition] per group. Slugs of the original 14 seed
 * terms are kept identical so the migration UPSERTs them in place (they get
 * English definitions + a group assigned).
 *
 * NOTE: brand is GMP-free — koi bhi Grey Market Premium term yahan nahi hai.
 */
export const GLOSSARY_GROUPS = [
  {
    name: "IPO Basics",
    terms: [
      ["IPO (Initial Public Offer)", "ipo", "An IPO is the first time a private company offers its shares to the general public. Money raised goes either to the company (fresh issue) or to existing shareholders who sell (offer for sale)."],
      ["Share (Equity Share)", "share", "A share is one unit of ownership in a company. Owning shares makes you a part-owner (shareholder) with a proportionate claim on profits and voting rights."],
      ["Face Value", "face-value", "The nominal value of a share as recorded in the company's books, often ₹1 or ₹10. It is used for accounting and dividend calculations, not for market pricing."],
      ["Market Capitalisation", "market-capitalisation", "The total market value of a company's shares: current share price multiplied by the total number of shares. It is the quickest way to size up a company."],
      ["Primary Market", "primary-market", "The market where new securities are issued for the first time, such as IPOs and FPOs. Money flows directly from investors to the company."],
      ["Secondary Market", "secondary-market", "The market where already-listed shares are bought and sold between investors on exchanges like NSE and BSE. The company receives no money here."],
      ["Stock Exchange (NSE & BSE)", "stock-exchange", "A regulated platform where listed securities are traded. In India the main exchanges are the National Stock Exchange (NSE) and the Bombay Stock Exchange (BSE)."],
      ["Demat Account", "demat-account", "A dematerialised account that holds your shares and other securities in electronic form. It is mandatory for receiving IPO allotment and for trading."],
      ["Trading Account", "trading-account", "The account, linked to your demat and bank account, that lets you place buy and sell orders on the exchange through a broker."],
      ["Depository (NSDL & CDSL)", "depository", "An institution that holds securities in electronic form and handles transfer of ownership. India has two depositories: NSDL and CDSL."],
    ],
  },
  {
    name: "Types of IPOs & Other Issues",
    terms: [
      ["Mainboard IPO", "mainboard-ipo", "An IPO by a larger company listed on the main segment of NSE or BSE. It follows the standard book-building process with retail, NII and QIB categories."],
      ["SME IPO", "sme-ipo", "An IPO by a small or medium enterprise on dedicated SME platforms (NSE Emerge, BSE SME). Lot sizes and minimum investment are usually much higher than mainboard."],
      ["Fresh Issue", "fresh-issue", "The part of an IPO where new shares are created and the money goes into the company for growth, debt repayment or other stated objectives."],
      ["Offer for Sale (OFS)", "offer-for-sale", "The part of an IPO where existing shareholders sell their own shares to the public. The money goes to those sellers, not to the company."],
      ["Follow-on Public Offering (FPO)", "fpo", "A public issue of shares by a company that is already listed. It can be a fresh issue or an offer for sale, similar in mechanics to an IPO."],
      ["Rights Issue", "rights-issue", "An offer of new shares to existing shareholders in proportion to their holding, usually at a discount, giving them the right (not obligation) to subscribe."],
      ["Bonus Issue", "bonus-issue", "Free additional shares given to existing shareholders out of the company's reserves, in a ratio such as 1:1. It increases share count but not the company's value."],
      ["Private Placement", "private-placement", "Raising capital by selling shares to a select group of investors instead of the public. It is faster and involves fewer disclosures than a public issue."],
      ["Book Building Process", "book-building-process", "The standard IPO method where a price band is announced and investors bid within it. The final issue price is discovered from the collected demand."],
      ["Fixed Price Issue", "fixed-price-issue", "An issue where the company fixes a single issue price in advance instead of discovering it through bidding. Mostly used by smaller SME issues."],
    ],
  },
  {
    name: "Issue Documents & Process",
    terms: [
      ["DRHP", "drhp", "Draft Red Herring Prospectus — the draft document a company files with SEBI before an IPO, describing its business, financials, risks and the proposed issue."],
      ["Red Herring Prospectus (RHP)", "red-herring-prospectus", "The near-final offer document filed with the registrar after SEBI observations. It contains all issue details except the final price and final size."],
      ["Prospectus", "prospectus", "The final legal offer document inviting the public to subscribe, including the final price, issue size and all disclosures required by law."],
      ["Abridged Prospectus", "abridged-prospectus", "A short summary of the full prospectus that must accompany every IPO application form, so investors can read the essentials quickly."],
      ["Roadshow", "roadshow", "Presentations by the company's management to institutional investors before the issue opens, used to explain the business story and build demand."],
      ["Anchor Investor Round", "anchor-investor-round", "A one-day window before the public issue opens in which large institutional investors can subscribe at the issue price, signalling confidence to the market."],
      ["Bid / Issue Open Date", "bid-open-date", "The first day on which investors can submit IPO applications. The issue typically stays open for three working days."],
      ["Issue Close Date", "issue-close-date", "The last day to submit an IPO application. Bidding and UPI mandate approval must be completed before the closing time on this day."],
      ["Registrar to an Issue", "registrar-to-an-issue", "The SEBI-registered agency that processes applications, finalises the basis of allotment and handles refunds and demat credits for an IPO."],
    ],
  },
  {
    name: "Price, Size & Structure",
    terms: [
      ["Price Band", "price-band", "The range of prices at which investors can bid in an IPO, for example ₹340–₹358. The final issue price is picked from within this band."],
      ["Floor Price", "floor-price", "The lowest price in the IPO price band. Bidding at the floor means you will never pay more than that price if allotted."],
      ["Cap Price (Ceiling)", "cap-price", "The highest price in the IPO price band. Most retail investors bid at the cap (cut-off) to maximise the chance of allotment."],
      ["Cut-off Price", "cut-off-price", "An option in the retail application to accept whatever final price is discovered. Bidding at cut-off is generally recommended for retail investors."],
      ["Final Issue Price", "final-issue-price", "The price at which shares are actually allotted, decided after bidding closes based on demand across investor categories."],
      ["Issue Premium", "issue-premium", "The amount charged above the face value of a share. For example, a ₹10 face-value share issued at ₹350 carries a ₹340 premium."],
      ["Discount", "issue-discount", "A reduction from the issue price offered to specific groups such as employees or shareholders in some issues, as disclosed in the prospectus."],
      ["Issue Size", "issue-size", "The total amount of money the IPO aims to raise, expressed in crore. It equals the fresh issue plus the offer for sale at the final price."],
      ["Minimum Subscription", "minimum-subscription", "The least amount of investor demand (usually 90% of the issue) required for an IPO to proceed. If not met, the issue is cancelled and money refunded."],
      ["Price Discovery", "price-discovery", "The process by which the market settles on a price through bids and trades — in an IPO via book building, and after listing via daily trading."],
    ],
  },
  {
    name: "Investor Categories & Reservation",
    terms: [
      ["Retail Individual Investor (RII)", "rii", "The category for individual investors applying up to ₹2 lakh in an IPO. It carries a reserved portion of the issue and favourable allotment rules."],
      ["Qualified Institutional Buyer (QIB)", "qib", "The category of large institutional investors such as mutual funds, banks, insurers and foreign portfolio investors. At least 50% of most issues is reserved for QIBs."],
      ["Non-Institutional Investor (NII / HNI)", "nii", "The category for individuals and entities applying for more than ₹2 lakh, also called HNI. It has its own reservation and typically sees heavy oversubscription."],
      ["Employee Reservation Portion", "employee-reservation", "A small slice of some IPOs reserved for the company's employees, often with a discount, subject to the limits disclosed in the prospectus."],
      ["Promoter / Promoter Group", "promoter-group", "The individuals or entities who founded or control the company. Their holding percentage and any selling in the IPO are key disclosures."],
      ["Minimum Public Shareholding", "minimum-public-shareholding", "The regulatory requirement that listed companies keep a minimum portion (generally 25%) of their shares with the public within a set time after listing."],
      ["Category-wise Reservation", "category-wise-reservation", "The rule that an IPO's shares are split into fixed portions for QIB, NII and retail investors, so each group competes only within its own portion."],
      ["Anchor Investor", "anchor-investor", "A qualified institutional buyer that subscribes in the anchor window before the public issue, usually subject to a 30-day lock-in on those shares."],
    ],
  },
  {
    name: "Subscription & Bidding",
    terms: [
      ["Subscription", "subscription", "The total demand for an IPO expressed as a multiple of the shares offered, shown separately for QIB, NII and retail categories (for example 11.76x)."],
      ["Oversubscription", "oversubscription", "When bids received exceed the shares offered. Heavy oversubscription reduces the chance of allotment, especially in the retail and NII portions."],
      ["Under-subscription", "under-subscription", "When bids received are fewer than the shares offered. If minimum subscription is not reached, the issue fails and application money is refunded."],
      ["Bid", "bid", "An investor's application stating how many lots they want and at what price within the band. Each bid is a formal offer to buy on those terms."],
      ["Lot Size", "lot-size", "The fixed number of shares in one IPO application unit, derived from the price band so that one lot costs roughly ₹10,000–₹15,000 for retail."],
      ["Bid Quantity", "bid-quantity", "The total number of shares you apply for, which must be a multiple of the lot size. More lots mean a larger amount blocked for the application."],
      ["Multiple Applications", "multiple-applications", "Submitting more than one IPO application in the same name or PAN. It is prohibited and all such applications are rejected by the registrar."],
      ["Bid / Issue Period", "bid-period", "The window, usually three working days, during which IPO applications can be submitted, revised or withdrawn before the issue closes."],
      ["Revision of Bid", "bid-revision", "Changing an already-submitted bid's price or quantity before the issue closes, for example raising your bid to the cut-off on the final day."],
    ],
  },
  {
    name: "Allotment, Payment & Refunds",
    terms: [
      ["Allotment", "allotment", "The allocation of IPO shares to successful applicants after the issue closes. If you are not allotted, your blocked money is released in full."],
      ["Basis of Allotment", "basis-of-allotment", "The official document and method showing how shares were allotted category-wise, including oversubscription ratios and the basis on which each application succeeded."],
      ["Proportionate Allotment", "proportionate-allotment", "The method used in heavily subscribed categories (mainly QIB and NII) where shares are allotted in proportion to the size of each bid."],
      ["Allotment Date", "allotment-date", "The day, usually five to six working days after issue close, when the basis of allotment is finalised and allotment status becomes available."],
      ["ASBA", "asba", "Application Supported by Blocked Amount — the IPO payment mechanism in which your bank blocks the application amount instead of debiting it until allotment."],
      ["UPI Mandate", "upi-mandate", "The approval you give in your UPI app to block the IPO application amount. Without accepting the mandate before the deadline, the application is incomplete."],
      ["Blocked Amount", "blocked-amount", "The money held in your bank account for an IPO application under ASBA. It stays in your account and is debited only if shares are allotted."],
      ["Refund / Unblocking", "refund", "The release of application money to investors who did not get allotment (or got partial allotment), done automatically by the registrar and the bank."],
      ["Demat Credit", "demat-credit", "The deposit of allotted shares into your demat account, which happens one day before listing so shares are ready for trading on listing day."],
      ["Retail Application Limit", "retail-application-limit", "The maximum application value (₹2 lakh) for the retail category. Applications above this limit are treated under NII category rules."],
    ],
  },
  {
    name: "Listing & Post-Listing Performance",
    terms: [
      ["Listing", "listing", "The admission of a company's shares to trading on a stock exchange for the first time after the IPO is completed."],
      ["Listing Date", "listing-date", "The day shares begin trading on the exchange, usually three working days after the allotment date under the current settlement cycle."],
      ["Listing Price", "listing-price", "The first traded price of the share on the exchange, decided by the opening auction of demand and supply on listing morning."],
      ["Listing Gain", "listing-gain", "The percentage difference between the listing price and the issue price. A positive listing gain is often called a listing pop."],
      ["Listing Discount", "listing-discount", "When shares open below the issue price on listing day, giving allotment holders a paper loss at the outset."],
      ["Current Market Price (CMP)", "current-market-price", "The price at which a listed share is trading right now. Comparing CMP with the issue price shows post-listing performance."],
      ["52-Week High / Low", "52-week-high-low", "The highest and lowest prices at which a share has traded over the past year — a quick view of its price range and momentum."],
      ["Index Inclusion", "index-inclusion", "Adding a listed stock to indices such as Nifty or Sensex after it meets eligibility rules, which can trigger buying from index funds."],
      ["Post-listing Performance", "post-listing-performance", "How a share behaves after listing — gains, drawdowns and volatility. This is what long-term investors should track, not just the listing pop."],
    ],
  },
  {
    name: "Market & Trading Terms",
    terms: [
      ["Circuit Limit", "circuit-limit", "The exchange-imposed daily price band (for example 5%, 10%, 20%) within which a stock can move, used to curb extreme volatility."],
      ["Upper Circuit", "upper-circuit", "The maximum price a stock can reach in a day. At upper circuit there are only buyers and no sellers, so trading can halt."],
      ["Lower Circuit", "lower-circuit", "The minimum price a stock can fall to in a day. At lower circuit there are only sellers, and trading can be paused."],
      ["Bull Market", "bull-market", "A prolonged period of rising share prices and investor optimism."],
      ["Bear Market", "bear-market", "A prolonged period of falling share prices and pessimism, typically a decline of 20% or more from recent highs."],
      ["Volatility", "volatility", "How sharply and quickly a share's price moves up and down. New listings and small-cap stocks tend to be more volatile."],
      ["Liquidity", "liquidity", "How easily a share can be bought or sold without moving its price much. High liquidity means tight spreads and quick exits."],
      ["Volume", "volume", "The number of shares traded in a session. Rising volume alongside rising price is generally seen as stronger conviction."],
      ["Delivery Trading", "delivery-trading", "Buying shares and holding them in your demat account beyond the trading day, as opposed to squaring off intraday."],
      ["Intraday Trading", "intraday-trading", "Buying and selling the same shares within one trading day, closing all positions before the market closes. It carries high risk."],
      ["T+1 Settlement", "t-plus-1-settlement", "India's settlement cycle in which shares and money are exchanged one working day after the trade date."],
      ["Free Float", "free-float", "The portion of a company's shares actually available for public trading, excluding promoter and other locked-in holdings."],
      ["Delivery Percentage", "delivery-percentage", "The share of a day's traded volume that ends up as delivery (held in demat), used to gauge genuine investment interest versus speculation."],
    ],
  },
  {
    name: "Financial Metrics & Valuation",
    terms: [
      ["Revenue (Top Line)", "revenue", "The total money a company earns from its business before any costs are deducted."],
      ["Net Profit (Bottom Line)", "net-profit", "The profit left after all expenses, interest and taxes. Consistent growth in net profit is a key quality signal."],
      ["EBITDA", "ebitda", "Earnings before interest, taxes, depreciation and amortisation — a view of operating profitability independent of capital structure."],
      ["Profit Margin", "profit-margin", "Net profit as a percentage of revenue. Higher and stable margins usually indicate pricing power and cost control."],
      ["Earnings Per Share (EPS)", "eps", "Net profit divided by the number of shares. It shows how much profit each share represents and feeds the P/E ratio."],
      ["Price-to-Earnings (P/E) Ratio", "pe-ratio", "Share price divided by EPS. It tells how many rupees investors pay for one rupee of earnings, useful for peer comparison."],
      ["Price-to-Book (P/B) Ratio", "price-to-book", "Share price divided by book value per share. It is commonly used for banks and asset-heavy businesses."],
      ["Return on Equity (ROE)", "roe", "Net profit as a percentage of shareholders' equity — how efficiently the company uses owners' money to generate profit."],
      ["Return on Capital Employed (ROCE)", "roce", "Operating profit as a percentage of total capital employed (equity plus debt), measuring the efficiency of all capital used."],
      ["Debt-to-Equity Ratio", "debt-to-equity", "Total debt divided by shareholders' equity. Lower ratios generally mean less financial stress in downturns."],
      ["Book Value / Net Worth", "book-value", "The company's assets minus liabilities as per its balance sheet; per share when divided by the share count."],
      ["Dividend", "dividend", "A portion of profit distributed to shareholders, usually expressed per share. Growth companies often reinvest instead of paying dividends."],
    ],
  },
  {
    name: "Regulation, Compliance & Governance",
    terms: [
      ["SEBI", "sebi", "The Securities and Exchange Board of India — the regulator that protects investors and oversees markets, IPOs and intermediaries."],
      ["ICDR Regulations", "icdr-regulations", "SEBI's Issue of Capital and Disclosure Requirements rules that govern how companies issue shares to the public, including IPO process and disclosures."],
      ["KYC", "kyc", "Know Your Customer — the identity verification (PAN, address, bank details) required before you can invest through a broker or bank."],
      ["PAN", "pan", "Permanent Account Number, the tax identity mandatory for all IPO applications and securities transactions in India."],
      ["Lock-in Period", "lock-in-period", "A time during which certain shareholders (promoters, anchors) cannot sell their shares, protecting public investors from immediate supply shocks."],
      ["Insider Trading", "insider-trading", "Buying or selling shares using unpublished price-sensitive information. It is illegal and strictly penalised under SEBI rules."],
      ["Corporate Governance", "corporate-governance", "The system of boards, audits, disclosures and controls by which a company is run. Good governance is a key qualitative check before investing."],
      ["Material Disclosure", "material-disclosure", "The obligation of listed companies to promptly inform exchanges of any event or number that can materially affect shareholders, such as big orders or defaults."],
      ["Registrar of Companies (RoC)", "registrar-of-companies", "The government office under the Ministry of Corporate Affairs where company incorporation documents and the final prospectus are filed."],
      ["SCORES", "scores", "SEBI's online grievance redressal system where investors can lodge complaints against listed companies and market intermediaries."],
      ["Surveillance Measure", "surveillance-measure", "Extra exchange controls (additional margins, trade-to-trade status) applied to stocks showing unusual price or volume movement."],
    ],
  },
  {
    name: "Risks & Smart Investing Habits",
    terms: [
      ["Market Risk", "market-risk", "The possibility that an overall market fall drags most stocks down, regardless of how good an individual company is."],
      ["Business Risk", "business-risk", "The risk that a company's own operations, competition or management decisions hurt its profits and therefore its share price."],
      ["Liquidity Risk", "liquidity-risk", "The risk of not being able to sell a stock quickly at a fair price, common in thinly traded small-cap and SME stocks."],
      ["Risk Factors Section", "risk-factors-section", "The mandatory part of the DRHP and prospectus listing company-specific and general risks. Reading it is as important as reading the growth story."],
      ["Diversification", "diversification", "Spreading money across assets and sectors so that one bad investment cannot damage the whole portfolio."],
      ["Investment Horizon", "investment-horizon", "The length of time you plan to stay invested. Longer horizons usually smooth out short-term volatility."],
      ["Surplus Money", "surplus-money", "Money you invest should be beyond your emergency fund and near-term needs, so that market falls never force a distressed sale."],
      ["Rumours & Tips", "rumours-and-tips", "Unverified social-media or forwarded stock tips. Regulated disclosures, not tips, should be the basis of any investment decision."],
      ["Compounding", "compounding", "Earning returns on your returns over time — the quiet engine behind long-term wealth creation from equity investing."],
    ],
  },
];

/** Flatten groups into rows with group name + stable sort_order (groupIndex*100 + i). */
export function glossaryRows() {
  const rows = [];
  GLOSSARY_GROUPS.forEach((g, gi) => {
    g.terms.forEach(([term, slug, definition], i) => {
      rows.push({ grp: g.name, term, slug, definition, sort_order: gi * 100 + i });
    });
  });
  return rows;
}
